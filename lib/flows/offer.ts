import {
  unstable_cacheLife as cacheLife,
  unstable_cacheTag as cacheTag,
} from "next/cache";
import { api } from "@/convex/_generated/api";
import type { FlowEmailId } from "@/convex/lib/flowDefs";
import { convexQuery } from "@/lib/convex/server";
import { PROMOTIONS_TAG, getAnnouncedPromotion } from "@/lib/crm/promotions";

// Descuentos de los flujos. Son códigos fijos, un uso por cliente, que viven
// como promociones normales (/admin/promotions) sincronizadas con Shopify. Los
// crea el botón de /admin/automations (lib/flows/actions.ts).
export const FLOW_CODES = {
  welcome: {
    code: "PAATJUMPS10",
    percentage: 10,
    name: "Bienvenida (pop-up)",
  },
  recovery: {
    code: "VUELVE15",
    percentage: 15,
    name: "Recuperación de carrito",
  },
} as const;

export const FLOWS_TAG = "flows";

export type Offer = { code: string; percentage: number };

async function fixedOffer(
  kind: keyof typeof FLOW_CODES,
): Promise<Offer | null> {
  "use cache";
  cacheTag(PROMOTIONS_TAG);
  cacheLife("minutes");

  const { code } = FLOW_CODES[kind];
  const promo = await convexQuery(api.promotions.byCode, { code });
  const now = Date.now();
  if (
    !promo?.active ||
    promo.startsAt > now ||
    (promo.endsAt !== null && promo.endsAt <= now)
  ) {
    return null;
  }
  return { code, percentage: promo.percentage };
}

// Con una promoción anunciada en la web, los flujos ofrecen esa: los códigos no
// se suman y no tiene sentido mandar uno que descuente menos.
async function bestOffer(kind: keyof typeof FLOW_CODES): Promise<Offer | null> {
  const [fixed, announced] = await Promise.all([
    fixedOffer(kind),
    getAnnouncedPromotion(),
  ]);
  if (!announced || (fixed && fixed.percentage >= announced.percentage)) {
    return fixed;
  }
  return { code: announced.code, percentage: announced.percentage };
}

export function getWelcomeOffer() {
  return bestOffer("welcome");
}

export function offerFor(email: FlowEmailId) {
  return bestOffer(email.startsWith("welcome") ? "welcome" : "recovery");
}

async function enabledFlows(): Promise<string[]> {
  "use cache";
  cacheTag(FLOWS_TAG);
  cacheLife("minutes");
  try {
    return await convexQuery(api.flows.enabledFlows, {});
  } catch (error) {
    // La tienda no se cae por esto: sin saberlo, no se ofrece nada. Pasa en el
    // build que estrena la función (Vercel compila antes de subirla a Convex).
    console.error("[flows] enabledFlows", error);
    return [];
  }
}

// Lo que ofrece el pop-up: solo si hay código y la bienvenida está encendida
// (si no, prometería un email que no va a salir).
export async function getPopupOffer(): Promise<Offer | null> {
  const [offer, flows] = await Promise.all([getWelcomeOffer(), enabledFlows()]);
  return flows.includes("welcome") ? offer : null;
}

export async function stockAlertsEnabled() {
  return (await enabledFlows()).includes("back_in_stock");
}
