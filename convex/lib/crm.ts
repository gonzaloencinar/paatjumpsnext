import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { exitCheckoutFlows } from "./flows";

// Helpers compartidos por los motores y webhooks del CRM (convex/engine.ts,
// convex/shopifySync.ts, convex/carts.ts). Todo corre DENTRO de la mutation
// llamante, así que cada flujo completo es transaccional — sustituye a los
// RPC con FOR UPDATE SKIP LOCKED del legacy sin necesidad de locks.

export async function checkoutByLegacyId(
  ctx: QueryCtx | MutationCtx,
  checkoutId: number,
) {
  return await ctx.db
    .query("checkouts")
    .withIndex("by_checkout_id", (q) => q.eq("checkoutId", checkoutId))
    .first();
}

export async function contactByEmail(
  ctx: QueryCtx | MutationCtx,
  email: string,
) {
  return await ctx.db
    .query("contacts")
    .withIndex("by_email", (q) => q.eq("email", email))
    .first();
}

// Cierra un checkout que acabó en pedido: 'recovered' si algún email de
// recuperación ya había salido (recoverySentAt), 'converted' si no.
// Idempotente: reintentos y orders/updated tardíos no duplican nada.
export async function markCheckoutConverted(
  ctx: MutationCtx,
  checkout: Doc<"checkouts">,
  order: { orderId: number; total: string | number | null },
  contactId: Id<"contacts"> | null,
) {
  const recovered = checkout.recoverySentAt !== undefined;

  await ctx.db.patch("checkouts", checkout._id, {
    status: recovered ? "recovered" : "converted",
    lastEventAt: Date.now(),
  });
  await exitCheckoutFlows(ctx, checkout._id, "order");

  if (recovered && contactId) {
    const events = await ctx.db
      .query("events")
      .withIndex("by_contact_and_created_at", (q) =>
        q.eq("contactId", contactId),
      )
      .take(2000);
    const dup = events.some(
      (e) =>
        e.type === "checkout_recovered" &&
        (e.payload as { checkout_id?: number } | null)?.checkout_id ===
          checkout.checkoutId,
    );
    if (!dup) {
      await ctx.db.insert("events", {
        contactId,
        type: "checkout_recovered",
        payload: {
          checkout_id: checkout.checkoutId,
          order_id: order.orderId,
          total: order.total,
        },
        createdAt: Date.now(),
      });
    }
  }
}

// Derivados del contacto recalculados desde la tabla de pedidos → idempotente
// ante reintentos (mismo cálculo en webhook y sync)
export async function recomputeContactOrders(
  ctx: MutationCtx,
  contactId: Id<"contacts">,
) {
  const orders = await ctx.db
    .query("orders")
    .withIndex("by_contact", (q) => q.eq("contactId", contactId))
    .take(5000);
  await ctx.db.patch("contacts", contactId, {
    ordersCount: orders.length,
    totalSpent: orders.reduce((sum, o) => sum + (o.totalPrice ?? 0), 0),
    lastOrderAt: orders.reduce<number | undefined>(
      (max, o) => (max !== undefined && max > o.createdAt ? max : o.createdAt),
      undefined,
    ),
  });
}

// Evento order_placed único por (contacto, payload.order_id): el equivalente
// transaccional del índice único events_order_placed_unique del legacy.
// Devuelve true si el pedido es nuevo para ese contacto.
export async function insertOrderPlacedEventUnique(
  ctx: MutationCtx,
  contactId: Id<"contacts">,
  payload: {
    order_id: number;
    total: string | number | null;
    discount_code: string | null;
  },
) {
  const events = await ctx.db
    .query("events")
    .withIndex("by_contact_and_created_at", (q) => q.eq("contactId", contactId))
    .take(2000);
  const dup = events.some(
    (e) =>
      e.type === "order_placed" &&
      (e.payload as { order_id?: number } | null)?.order_id ===
        payload.order_id,
  );
  if (dup) return false;
  await ctx.db.insert("events", {
    contactId,
    type: "order_placed",
    payload,
    createdAt: Date.now(),
  });
  return true;
}
