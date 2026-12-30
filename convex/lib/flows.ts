import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { FLOWS, toLocale, type FlowKey } from "./flowDefs";

// Entrada y salida de los flujos de email. Todo corre DENTRO de la mutation
// llamante (webhooks de Shopify, carrito de la tienda, alta del pop-up…), así
// que el dato y su efecto en los flujos se confirman juntos. Hay como mucho
// una inscripción activa por persona y flujo.

const DAY_MS = 86_400_000;

export async function flowEnabled(ctx: QueryCtx | MutationCtx, flow: FlowKey) {
  const row = await ctx.db
    .query("flow_settings")
    .withIndex("by_flow", (q) => q.eq("flow", flow))
    .first();
  return row?.enabled ?? false;
}

export async function enrollmentsOf(
  ctx: QueryCtx | MutationCtx,
  contactId: Id<"contacts">,
  flow: FlowKey,
) {
  return await ctx.db
    .query("flow_enrollments")
    .withIndex("by_contact_and_flow", (q) =>
      q.eq("contactId", contactId).eq("flow", flow),
    )
    .order("desc")
    .take(200);
}

async function activeEnrollment(
  ctx: QueryCtx | MutationCtx,
  contactId: Id<"contacts">,
  flow: FlowKey,
) {
  return await ctx.db
    .query("flow_enrollments")
    .withIndex("by_contact_and_flow", (q) =>
      q.eq("contactId", contactId).eq("flow", flow).eq("status", "active"),
    )
    .first();
}

export async function cancelEnrollment(
  ctx: MutationCtx,
  id: Id<"flow_enrollments">,
  reason: string,
) {
  await ctx.db.patch("flow_enrollments", id, {
    status: "canceled",
    nextRunAt: undefined,
    endReason: reason,
  });
}

export async function exitFlows(
  ctx: MutationCtx,
  contactId: Id<"contacts">,
  flows: FlowKey[],
  reason: string,
) {
  for (const flow of flows) {
    const active = await activeEnrollment(ctx, contactId, flow);
    if (active) await cancelEnrollment(ctx, active._id, reason);
  }
}

// Carrito vaciado o checkout cerrado: fuera la recuperación que lo seguía.
export async function exitCheckoutFlows(
  ctx: MutationCtx,
  checkoutId: Id<"checkouts">,
  reason: string,
) {
  const rows = await ctx.db
    .query("flow_enrollments")
    .withIndex("by_checkout", (q) => q.eq("checkoutId", checkoutId))
    .take(100);
  for (const row of rows) {
    if (row.status === "active") await cancelEnrollment(ctx, row._id, reason);
  }
}

export async function enterFlow(
  ctx: MutationCtx,
  contactId: Id<"contacts">,
  flow: FlowKey,
  context: {
    checkoutId?: Id<"checkouts">;
    orderId?: number;
    productHandle?: string;
  } = {},
) {
  if (!(await flowEnabled(ctx, flow))) return null;
  const contact = await ctx.db.get("contacts", contactId);
  if (contact?.status !== "subscribed") return null;

  const now = Date.now();
  const nextRunAt = now + FLOWS[flow].steps[0]!.delay * 60_000;
  const active = await activeEnrollment(ctx, contactId, flow);
  if (active) {
    // Otro toque del mismo flujo: se queda con el carrito/producto más
    // reciente y, si aún no ha salido ningún email, el reloj vuelve a empezar.
    await ctx.db.patch("flow_enrollments", active._id, {
      ...context,
      ...(active.step === 0 && !active.leased
        ? { nextRunAt, startedAt: now }
        : {}),
    });
    return active._id;
  }
  return await ctx.db.insert("flow_enrollments", {
    flow,
    contactId,
    ...context,
    step: 0,
    status: "active",
    leased: false,
    attempts: 0,
    nextRunAt,
    startedAt: now,
    createdAt: now,
  });
}

// Pedidos reales de una persona (ni de prueba ni cancelados).
export async function realOrders(ctx: QueryCtx | MutationCtx, email: string) {
  const orders = await ctx.db
    .query("orders")
    .withIndex("by_email", (q) => q.eq("email", email))
    .take(500);
  return orders.filter((o) => !o.test && o.cancelledAt === undefined);
}

export async function boughtRecently(
  ctx: QueryCtx | MutationCtx,
  email: string,
  days: number,
) {
  const since = Date.now() - days * DAY_MS;
  return (await realOrders(ctx, email)).some((o) => o.createdAt >= since);
}

// Pedido nuevo: corta lo que intentaba venderle y arranca lo de después.
export async function onOrderPlaced(
  ctx: MutationCtx,
  contactId: Id<"contacts">,
  orderId: number,
) {
  await exitFlows(
    ctx,
    contactId,
    ["welcome", "welcome_resend", "checkout", "cart", "browse", "site"],
    "order",
  );
  // Los de después de comprar empiezan de cero con cada pedido.
  await exitFlows(
    ctx,
    contactId,
    ["post_purchase", "review", "winback"],
    "new_order",
  );
  await enterFlow(ctx, contactId, "post_purchase", { orderId });
  await enterFlow(ctx, contactId, "review", { orderId });
  await enterFlow(ctx, contactId, "winback", { orderId });
}

// Idioma del contacto: manda el último en el que nos ha visto.
export async function saveLocale(
  ctx: MutationCtx,
  contact: Doc<"contacts"> | null,
  raw: string | null | undefined,
) {
  const locale = toLocale(raw);
  if (!contact || !locale || contact.locale === locale) return;
  await ctx.db.patch("contacts", contact._id, {
    locale,
    updatedAt: Date.now(),
  });
}
