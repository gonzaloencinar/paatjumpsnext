"use node";

import { v } from "convex/values";
import { processCampaigns } from "../lib/crm/campaign-engine";
import { processDniRequests } from "../lib/crm/dni-requests";
import {
  pushPacklinkFulfillments,
  syncGeneiShipments,
  syncPacklinkShipments,
} from "../lib/crm/packlink-sync";
import {
  syncShopifyCustomers,
  syncShopifyOrders,
} from "../lib/crm/shopify-sync";
import { processFlows, processStockAlerts } from "../lib/flows/engine";
import {
  issueCreditNotesForOrder,
  reconcileRefundCreditNotes,
} from "../lib/holded/credit-notes";
import {
  backfillOldOrders,
  invoiceNewOrders,
  previewOldOrders,
} from "../lib/holded/receipts";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

// Tareas automáticas de la tienda (horarios en crons.ts). El trabajo está en
// lib/, que comparte código con el panel; aquí se decide qué corre junto y se
// aísla cada parte para que un fallo no se lleve por delante al resto.
//
// JOBS_ENABLED=1 las enciende. Solo está puesta en producción: la base de
// desarrollo tiene clientes reales y nunca debe escribirles.
const enabled = () => process.env.JOBS_ENABLED === "1";

const TICK_EMAIL_BUDGET = 50; // 50 × 600 ms ≈ 30 s de envío por minuto

// Ejecuta todas las partes y, si alguna falla, termina en error para que la
// ejecución salga en rojo en el panel de Convex.
async function runAll(parts: Record<string, () => Promise<unknown>>) {
  const results: Record<string, unknown> = {};
  const failed: string[] = [];
  for (const [name, run] of Object.entries(parts)) {
    try {
      results[name] = await run();
    } catch (error) {
      console.error(`[jobs] ${name}`, error);
      failed.push(name);
    }
  }
  console.log("[jobs]", JSON.stringify(results));
  if (failed.length > 0) throw new Error(`Han fallado: ${failed.join(", ")}`);
}

// Cada minuto: campañas, flujos y peticiones de DNI. Las campañas van primero;
// los flujos usan el presupuesto que quede.
export const emails = internalAction({
  args: {},
  handler: async () => {
    if (!enabled()) return null;
    let used = 0;
    await runAll({
      campaigns: async () => {
        const result = await processCampaigns();
        used = result.sent + result.skipped + result.failed;
        return result;
      },
      flows: () => processFlows(Math.max(0, TICK_EMAIL_BUDGET - used)),
      dniRequests: processDniRequests,
    });
    return null;
  },
});

// Primer email de bienvenida, nada más apuntarse (flows.onSignup)
export const welcome = internalAction({
  args: { contactId: v.id("contacts") },
  handler: async (_ctx, { contactId }) => {
    if (!enabled()) return null;
    await processFlows(1, contactId);
    return null;
  },
});

// Pedidos y clientes de Shopify → CRM. Los tickets van detrás porque dependen
// del estado de pago y las devoluciones recién sincronizados.
// Resincronizarlo todo: npx convex run --prod jobs:store '{"full":true}'
export const store = internalAction({
  args: { full: v.optional(v.boolean()) },
  handler: async (ctx, { full = false }) => {
    if (!enabled()) return null;
    await runAll({
      orders: async () => {
        const result = await syncShopifyOrders({ full });
        await ctx.scheduler.runAfter(0, internal.jobs.holded, {});
        return result;
      },
      customers: () => syncShopifyCustomers({ full }),
      stockAlerts: processStockAlerts,
    });
    return null;
  },
});

// Envíos de Packlink y Genei → CRM, y su seguimiento → Shopify
export const shipments = internalAction({
  args: {},
  handler: async () => {
    if (!enabled()) return null;
    await runAll({
      packlink: syncPacklinkShipments,
      genei: syncGeneiShipments,
      fulfillments: pushPacklinkFulfillments,
    });
    return null;
  },
});

// Tickets de los pedidos nuevos y rectificativas que falten
export const holded = internalAction({
  args: {},
  handler: async () => {
    if (!enabled()) return null;
    await runAll({
      receipts: () => invoiceNewOrders(),
      creditNotes: () => reconcileRefundCreditNotes(),
    });
    return null;
  },
});

// Rectificativas de un pedido recién devuelto (billing.requestCreditNotes)
export const creditNotes = internalAction({
  args: { orderId: v.number() },
  handler: async (_ctx, { orderId }) => {
    if (!enabled()) return null;
    console.log(
      "[jobs] creditNotes",
      JSON.stringify(await issueCreditNotesForOrder(orderId)),
    );
    return null;
  },
});

// Tickets de pedidos anteriores a HOLDED_AUTO_SINCE, sin email. A mano:
//   npx convex run --prod jobs:holdedBackfill '{"dry":true}'   → vista previa
//   npx convex run --prod jobs:holdedBackfill '{"limit":30}'   → emite
export const holdedBackfill = internalAction({
  args: { dry: v.optional(v.boolean()), limit: v.optional(v.number()) },
  handler: async (_ctx, { dry = false, limit = 30 }): Promise<unknown> =>
    dry ? await previewOldOrders(limit) : await backfillOldOrders(limit),
});
