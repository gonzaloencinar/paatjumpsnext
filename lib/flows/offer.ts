import {
  unstable_cacheLife as cacheLife,
  unstable_cacheTag as cacheTag,
} from "next/cache";
import { api } from "@/convex/_generated/api";
import { convexQuery } from "@/lib/convex/server";
import { PROMOTIONS_TAG, getAnnouncedPromotion } from "@/lib/crm/promotions";
import { bestOf, fetchFixedOffer, type Offer } from "./offer-live";

export const FLOWS_TAG = "flows";

async function welcomeFixedOffer(): Promise<Offer | null> {
  "use cache";
  cacheTag(PROMOTIONS_TAG);
  cacheLife("minutes");
  return await fetchFixedOffer("welcome");
}

export async function getWelcomeOffer(): Promise<Offer | null> {
  const [fixed, announced] = await Promise.all([
    welcomeFixedOffer(),
    getAnnouncedPromotion(),
  ]);
  return bestOf(fixed, announced);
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
