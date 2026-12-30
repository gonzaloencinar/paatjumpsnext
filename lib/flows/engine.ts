import { api } from "@/convex/_generated/api";
import type { FlowEmailId } from "@/convex/lib/flowDefs";
import { convexMutation, convexQuery } from "@/lib/convex/server";
import { tagStoreUrl } from "@/lib/crm/campaign-engine";
import { CRM } from "@/lib/crm/config";
import { sendCrmEmail } from "@/lib/email/send";
import { identityToken, unsubscribeUrl } from "@/lib/email/tokens";
import { shopifyLocale, type Locale } from "@/lib/i18n/config";
import { productPath } from "@/lib/i18n/routes";
import { reviewUrl } from "@/lib/reviews/link";
import { pickOrdered } from "@/lib/reviews/ordered";
import {
  fetchProduct,
  fetchProducts,
  shopifyFetch,
} from "@/lib/shopify/storefront";
import type { Product } from "@/lib/shopify/types";
import type { FunctionReturnType } from "convex/server";
import { offerFor } from "./offer-live";
import {
  REPLY_TO,
  renderFlowEmail,
  usesCatalog,
  usesCode,
  type EmailData,
  type EmailItem,
} from "./render";

// Envío de los flujos automáticos. Qué toca a quién lo decide Convex
// (convex/flows.ts → claimDue) y corre en convex/jobs.ts; aquí se monta el email en el idioma de la
// persona, con el catálogo de Shopify en ese idioma, y se envía por Resend.

const SEND_INTERVAL_MS = 600; // límite de Resend: ~2 emails por segundo
const MAX_CONSECUTIVE_FAILURES = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Job = FunctionReturnType<typeof api.flows.claimDue>[number];

type LineItem = {
  title?: string;
  variant?: string | null;
  quantity?: number;
  price?: string | null;
  product_id?: number | null;
};

const productItem = (product: Product, locale: Locale): EmailItem => ({
  title: product.title,
  image: product.featuredImage?.url ?? null,
  url: productPath(locale, product.handle),
  price: Number(product.priceRange.minVariantPrice.amount),
  currency: product.priceRange.minVariantPrice.currencyCode,
});

// Una tanda manda varios emails con el mismo catálogo: se pide una vez cada 5 min
const CATALOG_TTL_MS = 5 * 60_000;
const catalogs = new Map<Locale, { at: number; products: Product[] }>();

async function catalog(locale: Locale) {
  const known = catalogs.get(locale);
  if (known && Date.now() - known.at < CATALOG_TTL_MS) return known.products;
  const products = await fetchProducts({ sortKey: "BEST_SELLING", locale });
  catalogs.set(locale, { at: Date.now(), products });
  return products;
}

// Artículos guardados por los webhooks o la tienda → con foto y nombre en el
// idioma de la persona (casan por id de producto).
async function lineItems(
  raw: unknown,
  locale: Locale,
  options: { currency: string | null; linkToProduct: boolean },
): Promise<EmailItem[]> {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const products = await catalog(locale);
  return (raw as LineItem[]).map((item) => {
    const product = item.product_id
      ? products.find((p) => p.id.endsWith(`/${item.product_id}`))
      : undefined;
    const quantity = item.quantity ?? 1;
    const title = product?.title ?? item.title ?? "";
    return {
      title: item.variant ? `${title} · ${item.variant}` : title,
      image: product?.featuredImage?.url ?? null,
      url:
        options.linkToProduct && product
          ? productPath(locale, product.handle)
          : null,
      quantity,
      price: item.price ? Number(item.price) * quantity : null,
      currency: options.currency ?? "EUR",
    };
  });
}

export async function catalogData(
  locale: Locale,
): Promise<Pick<EmailData, "products" | "families">> {
  const products = (await catalog(locale)).filter((p) => p.availableForSale);
  const photo = (tag: string) =>
    products.find((p) => p.tags.includes(tag))?.featuredImage?.url ?? null;
  return {
    products: products.slice(0, 4).map((p) => productItem(p, locale)),
    families: { beaded: photo("Segmentada"), pvc: photo("PVC") },
  };
}

// Checkout de Shopify donde lo dejó, en su idioma y con el código ya puesto.
function recoveryUrl(raw: string, locale: Locale, code: string | null) {
  try {
    const url = new URL(raw);
    if (code) url.searchParams.set("discount", code);
    url.searchParams.set("locale", shopifyLocale(locale));
    return url.toString();
  } catch {
    return raw;
  }
}

function linkTagger(email: string, flow: string, emailId: string) {
  const identity = identityToken(email);
  return (url: string) => tagStoreUrl(url, `flujo-${flow}`, identity, emailId);
}

async function emailData(job: Job): Promise<EmailData | null> {
  const locale = job.contact.locale;
  const email = job.email as FlowEmailId;
  const offer = usesCode(email) ? await offerFor(email) : null;
  if (usesCode(email) && !offer) {
    throw new Error(`sin código de descuento activo para ${email}`);
  }

  const data: EmailData = {
    baseUrl: CRM.baseUrl,
    offer,
    items: [],
    total: null,
    products: [],
    families: { beaded: null, pvc: null },
    actionUrl: null,
    unsubscribeUrl: unsubscribeUrl(job.contact.email, locale),
    tagUrl: linkTagger(job.contact.email, job.flow, email),
  };

  if (usesCatalog(email)) Object.assign(data, await catalogData(locale));

  if (job.checkout) {
    data.items = await lineItems(job.checkout.lineItems, locale, {
      currency: job.checkout.currency,
      linkToProduct: false,
    });
    data.total =
      job.checkout.totalPrice !== null
        ? {
            amount: job.checkout.totalPrice,
            currency: job.checkout.currency ?? "EUR",
          }
        : null;
    data.actionUrl = job.checkout.recoveryUrl
      ? recoveryUrl(job.checkout.recoveryUrl, locale, offer?.code ?? null)
      : null;
  } else if (job.flow === "browse") {
    const product = job.productHandle
      ? await fetchProduct(job.productHandle, locale)
      : undefined;
    // Agotada o retirada desde que la miró: no hay nada que recordar.
    if (!product?.availableForSale) return null;
    const item = productItem(product, locale);
    data.items = [item];
    data.actionUrl = new URL(item.url!, CRM.baseUrl).toString();
  } else if (job.flow === "review") {
    const products = pickOrdered(await catalog(locale), job.orderItems);
    // Nada que valorar: lo que compró ya no está en la tienda.
    if (job.orderId === null || products.length === 0) return null;
    const url = reviewUrl(job.orderId, locale);
    data.actionUrl = url;
    data.items = products.map(({ productId, title, image }) => ({
      title,
      image,
      url: `${url}#comba-${productId}`,
      price: null,
    }));
  } else if (job.orderItems) {
    data.items = (
      await lineItems(job.orderItems, locale, {
        currency: null,
        linkToProduct: true,
      })
    ).map(({ quantity: _quantity, ...item }) => ({ ...item, price: null }));
  }
  return data;
}

export type FlowTickSummary = {
  sent: number;
  skipped: number;
  failed: number;
};

// Con contactId procesa solo a esa persona (bienvenida inmediata al apuntarse).
export async function processFlows(
  budget: number,
  contactId?: string,
): Promise<FlowTickSummary> {
  const summary: FlowTickSummary = { sent: 0, skipped: 0, failed: 0 };
  if (budget <= 0) return summary;

  const jobs = await convexMutation(api.flows.claimDue, {
    limit: budget,
    ...(contactId ? { contactId } : {}),
  });

  let consecutiveFailures = 0;
  for (const [index, job] of jobs.entries()) {
    if (index > 0) await sleep(SEND_INTERVAL_MS);
    const settle = (result: "sent" | "skipped" | "suppressed" | "failed") =>
      convexMutation(api.flows.settle, { id: job.id, step: job.step, result });
    try {
      const data = await emailData(job);
      if (!data) {
        await settle("skipped");
        summary.skipped += 1;
        continue;
      }
      const locale = job.contact.locale;
      const { subject, html, text } = renderFlowEmail(job.email, locale, data);
      const result = await sendCrmEmail({
        to: job.contact.email,
        subject,
        html,
        text,
        replyTo: REPLY_TO,
        template: `flow:${job.email}`,
        contactId: job.contact.id,
        flow: job.flow,
        flowEmail: job.email,
        locale,
        checkoutId: job.checkout?.checkoutId ?? null,
        // Reintentar tras un corte no duplica el email (Resend deduplica)
        idempotencyKey: `flow:${job.id}:${job.email}`,
      });
      if ("skipped" in result) {
        await settle("suppressed");
        summary.skipped += 1;
      } else {
        await settle("sent");
        summary.sent += 1;
      }
      consecutiveFailures = 0;
    } catch (error) {
      console.error(`[flows] ${job.flow}/${job.email} (${job.id})`, error);
      await settle("failed");
      summary.failed += 1;
      consecutiveFailures += 1;
      // Varios seguidos = problema del proveedor: el resto se reintenta solo
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) break;
    }
  }
  return summary;
}

// ─────────────────────────── aviso de stock ───────────────────────────

async function isAvailableNow(handle: string): Promise<boolean> {
  const res = await shopifyFetch<{
    data: { product: { availableForSale: boolean } | null };
    variables: { handle: string };
  }>({
    query: `query stock($handle: String!) {
      product(handle: $handle) { availableForSale }
    }`,
    variables: { handle },
  });
  return res.body.data.product?.availableForSale ?? false;
}

export async function processStockAlerts() {
  const alerts = await convexQuery(api.flows.pendingStockAlerts, {});
  const available = new Map<string, boolean>();
  let sent = 0;
  for (const alert of alerts) {
    if (!available.has(alert.productHandle)) {
      available.set(
        alert.productHandle,
        await isAvailableNow(alert.productHandle),
      );
    }
    if (!available.get(alert.productHandle)) continue;
    const locale = alert.locale;
    const product = await fetchProduct(alert.productHandle, locale);
    if (!product) continue;
    const item = productItem(product, locale);
    const { subject, html, text } = renderFlowEmail("back_in_stock", locale, {
      baseUrl: CRM.baseUrl,
      offer: null,
      items: [item],
      total: null,
      products: [],
      families: { beaded: null, pvc: null },
      actionUrl: new URL(item.url!, CRM.baseUrl).toString(),
      unsubscribeUrl: unsubscribeUrl(alert.email, locale),
      tagUrl: linkTagger(alert.email, "back_in_stock", "back_in_stock"),
    });
    try {
      await sendCrmEmail({
        to: alert.email,
        subject,
        html,
        text,
        replyTo: REPLY_TO,
        template: "flow:back_in_stock",
        contactId: alert.contactId,
        flow: "back_in_stock",
        flowEmail: "back_in_stock",
        locale,
        requested: true,
        idempotencyKey: `stock:${alert.id}`,
      });
      await convexMutation(api.flows.closeStockAlert, { id: alert.id });
      sent += 1;
    } catch (error) {
      console.error(`[flows] aviso de stock ${alert.id}`, error);
    }
    await sleep(SEND_INTERVAL_MS);
  }
  return { pending: alerts.length, sent };
}
