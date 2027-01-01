import { getShopifyScriptTags } from "@shopify/hydrogen";
import { localeToLanguage, type Locale } from "lib/i18n/config";
import Script from "next/script";

// Analítica de Shopify (docs/shopify-analitica.md). Solo en la web real: ni en
// local ni en las previews. SHOPIFY_ANALYTICS=1 la enciende para probarla.
export const shopifyAnalyticsEnabled =
  process.env.VERCEL_ENV === "production" ||
  process.env.SHOPIFY_ANALYTICS === "1";

const INLINE = ["shopify-global-bootstrap", "shopify-analytics-bus"];
const EXTERNAL = ["shopify-consent", "shopify-storefront-analytics"];

export function ShopifyScripts({
  locale,
  country,
}: {
  locale: Locale;
  country: string;
}) {
  if (!shopifyAnalyticsEnabled) return null;
  const { scripts } = getShopifyScriptTags({
    shop: {
      shopId: "105828417868",
      storefrontId: "0",
      myshopifyDomain: "ars0a5-xx.myshopify.com",
    },
    i18n: {
      country: country || "ES",
      language: localeToLanguage(locale),
      currency: "EUR",
    } as Parameters<typeof getShopifyScriptTags>[0]["i18n"],
    analytics: { channel: "headless" },
    // Sin aviso de cookies: manda lo que diga Shopify → Privacidad del cliente.
    consent: { mode: "no-banner" },
  });
  const byId = (id: string) => scripts.find((tag) => tag.attributes?.id === id);

  return (
    <>
      {/* Primero la configuración, en línea; los scripts de Shopify la leen. */}
      {INLINE.map((id) => {
        const tag = byId(id);
        return tag ? (
          <script
            key={id}
            id={id}
            data-config={String(
              (tag.attributes as Record<string, unknown>)["data-config"],
            )}
            dangerouslySetInnerHTML={{ __html: tag.innerHTML ?? "" }}
          />
        ) : null;
      })}
      {EXTERNAL.map((id) => {
        const src = (byId(id)?.attributes as Record<string, unknown>)?.src;
        return src ? (
          <Script
            key={id}
            id={id}
            src={String(src)}
            strategy="afterInteractive"
            crossOrigin="anonymous"
          />
        ) : null;
      })}
    </>
  );
}
