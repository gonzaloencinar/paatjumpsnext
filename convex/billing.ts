import { v } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { assertServerKey } from "./lib/server";

// Facturación Holded (tablas order_invoices y order_credit_notes, PKs legacy
// orderId numérico y refundId string). Solo primitivas de acceso a datos: la
// API de Holded, el mapeo de líneas/IVA, los reintentos (MAX_ATTEMPTS) y el
// corte HOLDED_AUTO_SINCE viven en lib/holded/*. La lectura de `orders` para
// decidir qué facturar vive aquí (scoped, igual que hizo tienda). Tablas
// pequeñas (22 tickets, 0 abonos): collect()/take() + filtro en JS.
//
// Convención de patch (la de convex/shipments.ts): en updateInvoice /
// updateCreditNote la clave AUSENTE no toca el campo y `null` lo borra
// (p. ej. error: null al facturar con éxito, como el UPDATE legacy).

// Quien emite un documento reserva la fila durante este rato: más de lo que
// puede durar una acción de Convex (10 min).
const CLAIM_LEASE_MS = 15 * 60_000;

const FETCH_LIMIT = 1000;
// Mismo tope que el .limit(200) del SQL legacy previo al join con invoices
const CANDIDATE_POOL = 200;

async function invoiceByOrder(ctx: QueryCtx | MutationCtx, orderId: number) {
  return await ctx.db
    .query("order_invoices")
    .withIndex("by_order_id", (q) => q.eq("orderId", orderId))
    .unique();
}

async function creditNoteByRefund(
  ctx: QueryCtx | MutationCtx,
  refundId: string,
) {
  return await ctx.db
    .query("order_credit_notes")
    .withIndex("by_refund_id", (q) => q.eq("refundId", refundId))
    .unique();
}

// ─────────────────────────── pausa sin cuota ───────────────────────────

const PAUSE_KEY = "holded_paused_until";

const pauseRow = (ctx: QueryCtx | MutationCtx) =>
  ctx.db
    .query("sync_state")
    .withIndex("by_key", (q) => q.eq("key", PAUSE_KEY))
    .unique();

// Hasta cuándo no hay que llamar a Holded (ms epoch; 0 = sin pausa)
export const holdedPausedUntil = query({
  args: { serverKey: v.string() },
  handler: async (ctx, { serverKey }): Promise<number> => {
    assertServerKey(serverKey);
    return ((await pauseRow(ctx))?.value as number | undefined) ?? 0;
  },
});

export const pauseHolded = mutation({
  args: { serverKey: v.string(), until: v.number() },
  handler: async (ctx, { serverKey, until }) => {
    assertServerKey(serverKey);
    const row = await pauseRow(ctx);
    const fields = { value: until, updatedAt: Date.now() };
    if (row) await ctx.db.patch("sync_state", row._id, fields);
    else await ctx.db.insert("sync_state", { key: PAUSE_KEY, ...fields });
    return null;
  },
});

// ─────────────────────────── tickets: lecturas ───────────────────────────

// Fila de estado del ticket de un pedido (claim/idempotencia en lib)
export const invoiceByOrderId = query({
  args: { serverKey: v.string(), orderId: v.number() },
  handler: async (ctx, { serverKey, orderId }) => {
    assertServerKey(serverKey);
    const row = await invoiceByOrder(ctx, orderId);
    if (!row) return null;
    return {
      status: row.status,
      holdedId: row.holdedId ?? null,
      documentNumber: row.documentNumber ?? null,
      attempts: row.attempts,
    };
  },
});

// Pedidos cobrados sin ticket todavía, en un rango de processedAt (ms epoch,
// [sinceMs, beforeMs)), en orden cronológico. Réplica del SQL legacy:
// paid + no cancelado + rango → orden asc → tope 200 → sin tests → fuera los
// ya facturados/omitidos/agotados (maxAttempts lo pasa la lib). Los pedidos
// sin processedAt quedan fuera (el rango legacy también los excluía).
export const invoiceCandidates = query({
  args: {
    serverKey: v.string(),
    sinceMs: v.optional(v.number()),
    beforeMs: v.optional(v.number()),
    limit: v.number(),
    maxAttempts: v.number(),
  },
  handler: async (
    ctx,
    { serverKey, sinceMs, beforeMs, limit, maxAttempts },
  ) => {
    assertServerKey(serverKey);
    const all = await ctx.db.query("orders").take(FETCH_LIMIT);
    const inRange = all
      .filter(
        (o) =>
          o.financialStatus === "paid" &&
          o.cancelledAt === undefined &&
          o.processedAt !== undefined &&
          (sinceMs === undefined || o.processedAt >= sinceMs) &&
          (beforeMs === undefined || o.processedAt < beforeMs),
      )
      .sort((a, b) => a.processedAt! - b.processedAt!)
      .slice(0, CANDIDATE_POOL)
      .filter((o) => !o.test);

    const invoices = await ctx.db.query("order_invoices").collect();
    const done = new Set(
      invoices
        .filter(
          (i) =>
            i.status === "created" ||
            i.status === "skipped" ||
            i.attempts >= maxAttempts,
        )
        .map((i) => i.orderId),
    );

    return inRange
      .filter((o) => !done.has(o.orderId))
      .slice(0, limit)
      .map((o) => ({
        orderId: o.orderId,
        name: o.name ?? null,
        email: o.email ?? null,
        financialStatus: o.financialStatus ?? null,
        cancelledAt: o.cancelledAt ?? null,
        test: o.test,
        totalRefunded: o.totalRefunded,
        totalPrice: o.totalPrice ?? null,
        processedAt: o.processedAt ?? null,
      }));
  },
});

// ─────────────────────────── tickets: escrituras ───────────────────────────

type ClaimableRow = {
  status: string;
  attempts: number;
  claimedUntil?: number;
  holdedId?: string;
  step?: string;
  emailedAt?: number;
};

// Por qué no se puede emitir ahora el documento de esta fila, o null si se puede
function blockedReason(
  row: ClaimableRow | null,
  now: number,
  maxAttempts: number,
) {
  if (!row) return null;
  if (row.status === "created" || row.status === "skipped") {
    return `ya ${row.status}`;
  }
  if (row.attempts >= maxAttempts) return "máximo de intentos";
  if ((row.claimedUntil ?? 0) > now) return "otra ejecución lo está emitiendo";
  return null;
}

// Lo que hace falta para seguir donde se quedó el intento anterior
const progressOf = (row: ClaimableRow | null) => ({
  claimed: true as const,
  attempts: row?.attempts ?? 0,
  holdedId: row?.holdedId ?? null,
  step: row?.step ?? null,
  emailedAt: row?.emailedAt ?? null,
});

// Reserva el ticket de un pedido antes de llamar a Holded. updateInvoice suelta
// la reserva al guardar el resultado.
export const claimInvoice = mutation({
  args: {
    serverKey: v.string(),
    orderId: v.number(),
    orderName: v.optional(v.string()),
    maxAttempts: v.number(),
  },
  handler: async (ctx, { serverKey, orderId, orderName, maxAttempts }) => {
    assertServerKey(serverKey);
    const now = Date.now();
    const row = await invoiceByOrder(ctx, orderId);
    const reason = blockedReason(row, now, maxAttempts);
    if (reason) return { claimed: false as const, reason };
    const claim = { claimedUntil: now + CLAIM_LEASE_MS, updatedAt: now };
    if (row) {
      await ctx.db.patch("order_invoices", row._id, claim);
    } else {
      await ctx.db.insert("order_invoices", {
        orderId,
        ...(orderName !== undefined ? { orderName } : {}),
        status: "pending",
        attempts: 0,
        createdAt: now,
        ...claim,
      });
    }
    return progressOf(row);
  },
});

// Update parcial por orderId (clave ausente = no tocar, null = borrar).
// updatedAt se sella aquí en cada escritura, como el UPDATE legacy.
export const updateInvoice = mutation({
  args: {
    serverKey: v.string(),
    orderId: v.number(),
    status: v.optional(v.string()),
    error: v.optional(v.union(v.string(), v.null())),
    holdedId: v.optional(v.union(v.string(), v.null())),
    step: v.optional(v.string()),
    documentNumber: v.optional(v.union(v.string(), v.null())),
    total: v.optional(v.number()),
    tax: v.optional(v.number()),
    emailedAt: v.optional(v.number()),
    attempts: v.optional(v.number()),
  },
  handler: async (ctx, { serverKey, orderId, ...input }) => {
    assertServerKey(serverKey);
    const existing = await invoiceByOrder(ctx, orderId);
    if (!existing) return null;
    await ctx.db.patch("order_invoices", existing._id, {
      // Guardar un resultado suelta la reserva
      ...(input.status !== undefined
        ? { status: input.status, claimedUntil: undefined }
        : {}),
      ...(input.error !== undefined
        ? { error: input.error ?? undefined }
        : {}),
      ...(input.holdedId !== undefined
        ? { holdedId: input.holdedId ?? undefined }
        : {}),
      ...(input.step !== undefined ? { step: input.step } : {}),
      ...(input.documentNumber !== undefined
        ? { documentNumber: input.documentNumber ?? undefined }
        : {}),
      ...(input.total !== undefined ? { total: input.total } : {}),
      ...(input.tax !== undefined ? { tax: input.tax } : {}),
      ...(input.emailedAt !== undefined
        ? { emailedAt: input.emailedAt }
        : {}),
      ...(input.attempts !== undefined ? { attempts: input.attempts } : {}),
      updatedAt: Date.now(),
    });
    return null;
  },
});

// ─────────────────────────── rectificativas ───────────────────────────

// Datos para la reconciliación de respaldo: pedidos ya facturados
// (status created) con devoluciones (totalRefunded > 0) y sus abonos. El
// criterio de cobertura (±0,02 €, maxAttempts) lo aplica la lib.
export const refundReconciliationCandidates = query({
  args: { serverKey: v.string() },
  handler: async (ctx, { serverKey }) => {
    assertServerKey(serverKey);
    const invoices = await ctx.db.query("order_invoices").collect();
    const invoicedIds = [
      ...new Set(
        invoices.filter((i) => i.status === "created").map((i) => i.orderId),
      ),
    ];

    const orders: { orderId: number; totalRefunded: number }[] = [];
    for (const orderId of invoicedIds) {
      const order = await ctx.db
        .query("orders")
        .withIndex("by_order_id", (q) => q.eq("orderId", orderId))
        .first();
      if (order && order.totalRefunded > 0) {
        orders.push({ orderId: order.orderId, totalRefunded: order.totalRefunded });
      }
    }

    const refundedIds = new Set(orders.map((o) => o.orderId));
    const notes = (await ctx.db.query("order_credit_notes").collect())
      .filter((n) => refundedIds.has(n.orderId))
      .map((n) => ({
        orderId: n.orderId,
        status: n.status,
        total: n.total ?? null,
        attempts: n.attempts,
      }));

    return { orders, notes };
  },
});

// Reserva la rectificativa de una devolución (como claimInvoice)
export const claimCreditNote = mutation({
  args: {
    serverKey: v.string(),
    refundId: v.string(),
    orderId: v.number(),
    maxAttempts: v.number(),
  },
  handler: async (ctx, { serverKey, refundId, orderId, maxAttempts }) => {
    assertServerKey(serverKey);
    const now = Date.now();
    const row = await creditNoteByRefund(ctx, refundId);
    const reason = blockedReason(row, now, maxAttempts);
    if (reason) return { claimed: false as const, reason };
    const claim = { claimedUntil: now + CLAIM_LEASE_MS, updatedAt: now };
    if (row) {
      await ctx.db.patch("order_credit_notes", row._id, claim);
    } else {
      await ctx.db.insert("order_credit_notes", {
        refundId,
        orderId,
        status: "pending",
        attempts: 0,
        createdAt: now,
        ...claim,
      });
    }
    return progressOf(row);
  },
});

// Webhook refunds/create: emite ya las rectificativas del pedido. Si falla, las
// recoge la reconciliación que va detrás de cada sincronización de pedidos.
export const requestCreditNotes = mutation({
  args: { serverKey: v.string(), orderId: v.number() },
  handler: async (ctx, { serverKey, orderId }) => {
    assertServerKey(serverKey);
    await ctx.scheduler.runAfter(0, internal.jobs.creditNotes, { orderId });
    return null;
  },
});

// Update parcial por refundId (misma convención que updateInvoice)
export const updateCreditNote = mutation({
  args: {
    serverKey: v.string(),
    refundId: v.string(),
    status: v.optional(v.string()),
    error: v.optional(v.union(v.string(), v.null())),
    holdedId: v.optional(v.union(v.string(), v.null())),
    step: v.optional(v.string()),
    documentNumber: v.optional(v.union(v.string(), v.null())),
    total: v.optional(v.number()),
    tax: v.optional(v.number()),
    attempts: v.optional(v.number()),
  },
  handler: async (ctx, { serverKey, refundId, ...input }) => {
    assertServerKey(serverKey);
    const existing = await creditNoteByRefund(ctx, refundId);
    if (!existing) return null;
    await ctx.db.patch("order_credit_notes", existing._id, {
      // Guardar un resultado suelta la reserva
      ...(input.status !== undefined
        ? { status: input.status, claimedUntil: undefined }
        : {}),
      ...(input.error !== undefined
        ? { error: input.error ?? undefined }
        : {}),
      ...(input.holdedId !== undefined
        ? { holdedId: input.holdedId ?? undefined }
        : {}),
      ...(input.step !== undefined ? { step: input.step } : {}),
      ...(input.documentNumber !== undefined
        ? { documentNumber: input.documentNumber ?? undefined }
        : {}),
      ...(input.total !== undefined ? { total: input.total } : {}),
      ...(input.tax !== undefined ? { tax: input.tax } : {}),
      ...(input.attempts !== undefined ? { attempts: input.attempts } : {}),
      updatedAt: Date.now(),
    });
    return null;
  },
});
