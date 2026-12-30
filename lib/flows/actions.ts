"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/convex/_generated/api";
import {
  FLOW_KEYS,
  FLOWS,
  isFlowEmailId,
  isFlowKey,
  type FlowKey,
} from "@/convex/lib/flowDefs";
import { convexMutation, convexQuery } from "@/lib/convex/server";
import { requireAdmin } from "@/lib/crm/actions";
import { PROMOTIONS_TAG } from "@/lib/crm/promotions";
import { transportSend } from "@/lib/email/provider";
import { isLocale } from "@/lib/i18n/config";
import {
  createShopifyDiscount,
  hasAdminToken,
  setShopifyDiscountActive,
} from "@/lib/shopify/admin";
import { FLOWS_TAG } from "./offer";
import { FLOW_CODES } from "./offer-live";
import { previewFlowEmail } from "./preview";
import { REPLY_TO, usesCode } from "./render";

// Acciones de /admin/automations.

export type FlowActionResult = { ok: true } | { error: string };

const failure = (error: unknown): FlowActionResult => ({
  error: error instanceof Error ? error.message : "No se pudo guardar.",
});

// Crea en Shopify y en /admin/promotions los códigos de los flujos que falten,
// y reactiva los que estén apagados.
async function ensureCodes() {
  if (!hasAdminToken()) {
    throw new Error("Falta SHOPIFY_ADMIN_API_TOKEN para crear los códigos.");
  }
  const promotions = await convexQuery(api.promotions.list, {});
  for (const { code, percentage, name } of Object.values(FLOW_CODES)) {
    const existing = promotions.find((p) => p.code === code);
    if (existing?.active) continue;
    if (existing) {
      if (existing.shopifyDiscountId) {
        await setShopifyDiscountActive(existing.shopifyDiscountId, true);
      }
      await convexMutation(api.promotions.setActive, {
        id: existing._id,
        active: true,
      });
      continue;
    }
    const startsAt = Date.now();
    const shopifyDiscountId = await createShopifyDiscount({
      title: `Flujos de email: ${name} (CRM)`,
      code,
      percentage,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: null,
      oncePerCustomer: true,
      combinesWithPacks: true,
    });
    const result = await convexMutation(api.promotions.create, {
      type: "general",
      name,
      code,
      percentage,
      startsAt,
      shopifyDiscountId,
    });
    if (result.error) throw new Error(result.error);
  }
}

async function setEnabled(flows: readonly FlowKey[], enabled: boolean) {
  const needCodes = flows.some((flow) =>
    FLOWS[flow].steps.some((s) => s.emails.some((e) => usesCode(e.id))),
  );
  if (enabled && needCodes) await ensureCodes();
  await convexMutation(api.flows.setEnabled, { flows: [...flows], enabled });
  updateTag(PROMOTIONS_TAG);
  updateTag(FLOWS_TAG);
  revalidatePath("/admin/automations");
}

export async function toggleFlow(
  flow: string,
  enabled: boolean,
): Promise<FlowActionResult> {
  await requireAdmin();
  if (!isFlowKey(flow)) return { error: "Ese flujo no existe." };
  try {
    await setEnabled([flow], enabled);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function enableAllFlows(): Promise<FlowActionResult> {
  await requireAdmin();
  try {
    await setEnabled(FLOW_KEYS, true);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function sendFlowTest(
  email: string,
  locale: string,
  to: string,
): Promise<FlowActionResult> {
  await requireAdmin();
  if (!isFlowEmailId(email) || !isLocale(locale)) {
    return { error: "Ese email no existe." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { error: "Ese email no parece válido." };
  }
  try {
    const { subject, html, text } = await previewFlowEmail(email, locale);
    await transportSend({
      to,
      subject: `[Prueba] ${subject}`,
      html,
      text,
      replyTo: REPLY_TO,
    });
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
