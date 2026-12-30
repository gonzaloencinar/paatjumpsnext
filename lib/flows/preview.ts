import type { FlowEmailId } from "@/convex/lib/flowDefs";
import { CRM } from "@/lib/crm/config";
import { homePath } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/config";
import { catalogData } from "./engine";
import { FLOW_CODES, offerFor } from "./offer-live";
import { renderFlowEmail } from "./render";

// Un email de los flujos con datos de ejemplo del catálogo real, para verlo en
// /admin/automations o mandarse una prueba.
export async function previewFlowEmail(email: FlowEmailId, locale: Locale) {
  const catalog = await catalogData(locale);
  const items = catalog.products.slice(0, email.startsWith("browse") ? 1 : 2);
  const offer =
    (await offerFor(email)) ??
    (email.startsWith("welcome") ? FLOW_CODES.welcome : FLOW_CODES.recovery);
  return renderFlowEmail(email, locale, {
    ...catalog,
    baseUrl: CRM.baseUrl,
    offer: { code: offer.code, percentage: offer.percentage },
    items: items.map((item) =>
      email.startsWith("review")
        ? { ...item, price: null }
        : { ...item, quantity: 1 },
    ),
    total: {
      amount: items.reduce((sum, item) => sum + (item.price ?? 0), 0),
      currency: "EUR",
    },
    actionUrl: `${CRM.baseUrl}${homePath(locale)}`,
    unsubscribeUrl: `${CRM.baseUrl}${homePath(locale)}`,
    tagUrl: (url) => url,
  });
}
