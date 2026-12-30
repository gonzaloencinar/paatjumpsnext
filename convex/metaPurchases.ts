import { v, type Infer } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, mutation } from "./_generated/server";
import { assertServerKey } from "./lib/server";

// Compra → Meta (Conversions API), con el webhook orders/create de Shopify: en
// el checkout los píxeles no se ejecutan sin consentimiento. docs/meta-pixel.md.
//
// Sin META_CAPI_TOKEN (p. ej. en dev) no hace nada.

const PIXEL_ID = "1887979068783060"; // el mismo que lib/meta-pixel.ts

// Reintentos si Meta falla. Todos caben en las 48 h en las que Meta descarta
// los eventos repetidos, así que una venta no puede contarse dos veces.
const RETRY_MS = [60_000, 10 * 60_000, 60 * 60_000, 6 * 60 * 60_000];

const purchaseFields = {
  orderId: v.number(),
  createdAt: v.number(),
  value: v.number(),
  currency: v.string(),
  // Cookies del píxel, IP y navegador: unen la compra con el anuncio.
  fbp: v.optional(v.string()),
  fbc: v.optional(v.string()),
  ip: v.optional(v.string()),
  userAgent: v.optional(v.string()),
  items: v.array(
    v.object({ id: v.string(), quantity: v.number(), item_price: v.number() }),
  ),
};
const purchaseValidator = v.object(purchaseFields);

export const enqueue = mutation({
  args: { serverKey: v.string(), purchase: purchaseValidator },
  returns: v.null(),
  handler: async (ctx, { serverKey, purchase }) => {
    assertServerKey(serverKey);
    await ctx.scheduler.runAfter(0, internal.metaPurchases.send, {
      purchase,
      attempt: 0,
    });
    return null;
  },
});

function toEvent(p: Infer<typeof purchaseValidator>) {
  return {
    event_name: "Purchase",
    event_id: `order_${p.orderId}`,
    // Meta no acepta fechas futuras.
    event_time: Math.floor(Math.min(p.createdAt, Date.now()) / 1000),
    action_source: "website",
    event_source_url: "https://checkout.paatjumps.com/",
    // Sin email, teléfono ni nombre.
    user_data: {
      fbp: p.fbp,
      fbc: p.fbc,
      client_ip_address: p.ip,
      client_user_agent: p.userAgent,
    },
    custom_data: {
      value: p.value,
      currency: p.currency,
      order_id: String(p.orderId),
      content_type: "product",
      content_ids: [...new Set(p.items.map((item) => item.id))],
      contents: p.items,
    },
  };
}

export const send = internalAction({
  args: { purchase: purchaseValidator, attempt: v.number() },
  returns: v.null(),
  handler: async (ctx, { purchase, attempt }) => {
    const token = process.env.META_CAPI_TOKEN;
    if (!token) return null;
    let error: string;
    try {
      const res = await fetch(
        `https://graph.facebook.com/v24.0/${PIXEL_ID}/events`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ data: [toEvent(purchase)] }),
        },
      );
      if (res.ok) return null;
      error = `${res.status}: ${await res.text()}`;
    } catch (e) {
      error = String(e);
    }
    console.error(`Meta Purchase order_${purchase.orderId}`, attempt, error);
    const delay = RETRY_MS[attempt];
    if (delay === undefined) {
      throw new Error(`Compra ${purchase.orderId} no enviada a Meta: ${error}`);
    }
    await ctx.scheduler.runAfter(delay, internal.metaPurchases.send, {
      purchase,
      attempt: attempt + 1,
    });
    return null;
  },
});
