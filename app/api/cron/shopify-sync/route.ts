import { NextResponse } from "next/server";
import {
  syncShopifyCustomers,
  syncShopifyOrders,
} from "@/lib/crm/shopify-sync";
import { processStockAlerts } from "@/lib/flows/engine";
import { reconcileRefundCreditNotes } from "@/lib/holded/credit-notes";
import { invoiceNewOrders } from "@/lib/holded/receipts";

// Sincronización Shopify → CRM (lib/crm/shopify-sync.ts): Vercel Cron cada
// 10 minutos con `Authorization: Bearer CRON_SECRET`. Primera ejecución =
// backfill completo (sin cursor); las siguientes son incrementales por
// updated_at. `?full=1` fuerza un resync completo (p. ej. tras añadir campos).

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const full = new URL(request.url).searchParams.get("full") === "1";
  try {
    const orders = await syncShopifyOrders({ full });
    const customers = await syncShopifyCustomers({ full });
    // Tras el sync (financial_status y devoluciones ya reconciliados):
    // emitir ticket de venta en Holded + email para los pedidos nuevos.
    let holded: unknown = [];
    try {
      holded = await invoiceNewOrders();
    } catch (error) {
      console.error("[cron/shopify-sync] holded", error);
      holded = { error: error instanceof Error ? error.message : "error" };
    }
    // Respaldo del webhook refunds/create: rectificativas pendientes de
    // pedidos facturados con devoluciones (idempotente por refund_id).
    let creditNotes: unknown = [];
    try {
      creditNotes = await reconcileRefundCreditNotes();
    } catch (error) {
      console.error("[cron/shopify-sync] credit-notes", error);
      creditNotes = {
        error: error instanceof Error ? error.message : "error",
      };
    }
    // Combas que han vuelto a haber: avisar a quien lo pidió
    let stockAlerts: unknown = null;
    try {
      stockAlerts = await processStockAlerts();
    } catch (error) {
      console.error("[cron/shopify-sync] stock-alerts", error);
      stockAlerts = { error: error instanceof Error ? error.message : "error" };
    }
    return NextResponse.json({
      ok: true,
      orders,
      customers,
      holded,
      creditNotes,
      stockAlerts,
    });
  } catch (error) {
    console.error("[cron/shopify-sync]", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "error" },
      { status: 500 },
    );
  }
}
