import { api } from "@/convex/_generated/api";
import type { FlowEmailId } from "@/convex/lib/flowDefs";
import { convexQuery } from "@/lib/convex/server";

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

export type FlowCodeKind = keyof typeof FLOW_CODES;

export type Offer = { code: string; percentage: number };

export async function fetchFixedOffer(
  kind: FlowCodeKind,
): Promise<Offer | null> {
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
export function bestOf(fixed: Offer | null, announced: Offer | null) {
  if (!announced || (fixed && fixed.percentage >= announced.percentage)) {
    return fixed;
  }
  return { code: announced.code, percentage: announced.percentage };
}

// Sin caché: la tienda usa la versión cacheada (./offer.ts).
export async function offerFor(email: FlowEmailId): Promise<Offer | null> {
  const [fixed, announced] = await Promise.all([
    fetchFixedOffer(email.startsWith("welcome") ? "welcome" : "recovery"),
    convexQuery(api.promotions.announced, { now: Date.now() }),
  ]);
  return bestOf(fixed, announced);
}
