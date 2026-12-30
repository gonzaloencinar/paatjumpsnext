import { NextResponse } from "next/server";
import { processCampaigns } from "@/lib/crm/campaign-engine";
import { processDniRequests } from "@/lib/crm/dni-requests";
import { processFlows } from "@/lib/flows/engine";

// Runner único del CRM (plan §10 y §16.1): Vercel Cron lo golpea cada minuto
// (vercel.json) con `Authorization: Bearer CRON_SECRET`. Procesa campañas
// (§16.3), flujos automáticos (lib/flows) con un presupuesto de emails compartido y las
// peticiones de DNI de pedidos con aduana (lib/crm/dni-requests.ts).

export const maxDuration = 60; // el presupuesto del tick está dimensionado para caber

const TICK_EMAIL_BUDGET = 50; // 50 × 600 ms ≈ 30 s de envío + overhead de DB

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    // Campañas primero (cap interno 40); los flujos usan lo que quede —
    // un blast grande los retrasa unos minutos como mucho, irrelevante para
    // delays de días.
    const campaigns = await processCampaigns();
    const used = campaigns.sent + campaigns.skipped + campaigns.failed;
    const flows = await processFlows(Math.max(0, TICK_EMAIL_BUDGET - used));
    // Volumen mínimo (pedidos con aduana): fuera del presupuesto del tick
    const dniRequests = await processDniRequests();
    return NextResponse.json({ ok: true, campaigns, flows, dniRequests });
  } catch (error) {
    console.error("[cron/automations]", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
