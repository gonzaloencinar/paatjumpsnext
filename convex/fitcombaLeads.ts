import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
  internalAction,
  internalQuery,
  type QueryCtx,
} from "./_generated/server";

// Lista de email de FitComba (app.fitcomba.com → /admin/leads): quien compra
// en la tienda y quien deja el email en la barra de descuento entra también
// en la lista de FitComba, con su origen. Cada hora (crons.ts) se envía la
// lista entera a POST <FITCOMBA_LEADS_URL> (Convex de FitComba, leads.ts); allí
// es idempotente y solo escribe lo que cambia. Las bajas y rebotes
// (suppressions) viajan como `unsubscribed` y FitComba deja de escribirles.
//
// FitComba empieza a escribir (5 emails en una semana, desde esta misma
// dirección) al día siguiente de recibir a alguien. Para que no coincidan con
// los nuestros, no se le pasa a nadie que esté en medio de un flujo ni a quien
// compró hace menos de 7 días: tras un pedido, FitComba escribe entre los días
// 8 y 16, y la reseña se pide el 17 (lib/flowDefs.ts). Las bajas no esperan.
//
// Sin FITCOMBA_LEADS_URL / FITCOMBA_LEADS_SECRET (p. ej. en dev) no hace nada.

type LeadSource =
  | "paatjumps_compra"
  | "paatjumps_descuento"
  | "paatjumps_newsletter";

type Lead = {
  email: string;
  name?: string;
  phone?: string;
  source: LeadSource;
  at: number;
  consent: boolean;
  unsubscribed?: boolean;
  paatjumps?: { orders: number; spentCents: number };
};

const DAY_MS = 86_400_000;
const SCAN = 20_000;
const BATCH = 500; // máximo por llamada en FitComba

// Emails a los que FitComba aún no debe escribir.
async function onHold(ctx: QueryCtx) {
  const held = new Set<string>();
  const orders = await ctx.db
    .query("orders")
    .withIndex("by_created_at", (q) =>
      q.gt("createdAt", Date.now() - 7 * DAY_MS),
    )
    .take(SCAN);
  for (const o of orders) {
    if (o.email && !o.test && o.cancelledAt === undefined) {
      held.add(o.email.trim().toLowerCase());
    }
  }
  const active = await ctx.db
    .query("flow_enrollments")
    .withIndex("by_status_and_next_run_at", (q) => q.eq("status", "active"))
    .take(SCAN);
  for (const e of active) {
    // Lo que llega semanas después del pedido ya le deja hueco.
    if (e.flow === "review" || e.flow === "winback") continue;
    if (e.flow === "post_purchase" && e.step >= 2) continue;
    const contact = await ctx.db.get("contacts", e.contactId);
    if (contact) held.add(contact.email);
  }
  return held;
}

export const collect = internalQuery({
  args: {},
  handler: async (ctx): Promise<Lead[]> => {
    const suppressed = new Set(
      (await ctx.db.query("suppressions").take(SCAN)).map((s) => s.email),
    );
    const leads: Lead[] = [];

    // Clientes de Shopify (sincronizados por shopifySync): compradores y
    // quien aceptó marketing sin comprar.
    for (const c of await ctx.db.query("customers").take(SCAN)) {
      const email = c.email?.trim().toLowerCase();
      if (!email) continue;
      const bought = c.ordersCount > 0;
      if (!bought && !c.acceptsEmailMarketing) continue;
      const name = [c.firstName, c.lastName].filter(Boolean).join(" ").trim();
      leads.push({
        email,
        ...(name ? { name } : {}),
        ...(c.phone ? { phone: c.phone } : {}),
        source: bought ? "paatjumps_compra" : "paatjumps_newsletter",
        at: c.shopifyCreatedAt ?? c.createdAt,
        consent: c.acceptsEmailMarketing === true,
        ...(suppressed.has(email) ? { unsubscribed: true } : {}),
        ...(bought
          ? {
              paatjumps: {
                orders: c.ordersCount,
                spentCents: Math.round(c.totalSpent * 100),
              },
            }
          : {}),
      });
    }

    // Contactos del CRM: el descuento de bienvenida (pop-up; antes sticky_bar) y quien aceptó
    // marketing en el checkout (si además compró, ya viene arriba).
    for (const c of await ctx.db.query("contacts").take(SCAN)) {
      leads.push({
        email: c.email,
        ...(c.firstName ? { name: c.firstName } : {}),
        source:
          c.source === "popup" || c.source === "sticky_bar"
            ? "paatjumps_descuento"
            : "paatjumps_newsletter",
        at: c.createdAt,
        consent: c.consent,
        ...(c.status === "unsubscribed" || suppressed.has(c.email)
          ? { unsubscribed: true }
          : {}),
      });
    }
    const held = await onHold(ctx);
    return leads.filter((l) => l.unsubscribed || !held.has(l.email));
  },
});

export const push = internalAction({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const url = process.env.FITCOMBA_LEADS_URL;
    const secret = process.env.FITCOMBA_LEADS_SECRET;
    if (!url || !secret) return null;
    const leads = await ctx.runQuery(internal.fitcombaLeads.collect, {});
    for (let i = 0; i < leads.length; i += BATCH) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ leads: leads.slice(i, i + BATCH) }),
      });
      if (!res.ok) {
        throw new Error(
          `FitComba /leads/ingest respondió ${res.status}: ${await res.text()}`,
        );
      }
    }
    return null;
  },
});
