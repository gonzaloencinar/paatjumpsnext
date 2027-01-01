import { AttributionTracker } from "components/analytics/attribution-tracker";
import { MetaPixel } from "components/analytics/meta-pixel";
import {
  ShopifyCartEvents,
  ShopifyPageView,
} from "components/analytics/shopify-events";
import {
  ShopifyScripts,
  shopifyAnalyticsEnabled,
} from "components/analytics/shopify-scripts";
import { VisitTracker } from "components/analytics/visit-tracker";
import { CartProvider } from "components/cart/cart-context";
import { RopesProvider } from "components/cart/ropes-context";
import { ShippingProvider } from "components/cart/shipping-context";
import { LocaleProvider } from "components/i18n/locale-context";
import { Navbar } from "components/layout/navbar";
import { SiteHeader } from "components/layout/site-header";
import { DiscountCodeHandler } from "components/marketing/discount-code-handler";
import { FreeShippingBar } from "components/marketing/free-shipping-bar";
import { SaleBar } from "components/marketing/sale-bar";
import { SaleProvider } from "components/marketing/sale-context";
import { WelcomeOffer } from "components/marketing/welcome-offer";
import { WelcomeToast } from "components/welcome-toast";
import { getPromotionByCode } from "lib/crm/promotions";
import { getPopupOffer } from "lib/flows/offer";
import { interTight } from "lib/fonts";
import {
  COUNTRY_COOKIE,
  defaultLocale,
  isLocale,
  localePrefix,
  locales,
} from "lib/i18n/config";
import { getClientDictionary } from "lib/i18n/dictionaries";
import { browsePath } from "lib/i18n/routes";
import { getCart } from "lib/shopify";
import { IDENTITY_COOKIE } from "lib/crm/identity";
import { getRopes } from "lib/ropes";
import { activeSale } from "lib/sale";
import { shippingZone } from "lib/shipping";
import { baseUrl, cn } from "lib/utils";
import { cookies, headers } from "next/headers";
import Script from "next/script";
import { ReactNode, Suspense } from "react";
import { Toaster } from "sonner";
import "../../globals.css";

const { SITE_NAME } = process.env;

// Root layout of the store tree (the admin CRM has its own under app/admin):
// each route group owning its <html> is what lets `lang` follow the locale.
export const metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: SITE_NAME!,
    template: `%s | ${SITE_NAME}`,
  },
  robots: {
    follow: true,
    index: true,
  },
  twitter: {
    card: "summary_large_image" as const,
  },
};

// Prerender every language tree (Spanish is served at the root via the proxy
// rewrite; the rest live under their own subfolder).
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function StoreLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Invalid locales (junk one-segment URLs like /favicon.ico that skip the
  // middleware rewrite) 404 in the PAGES — a notFound() thrown from a layout
  // has no boundary and breaks the render. Normalize here for the providers.
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;

  // Don't await the fetch, pass the Promise to the context provider
  const cart = getCart();
  // Combas para los selectores de color de los packs (ficha y carrito).
  const [offer, ropes] = await Promise.all([getPopupOffer(), getRopes(locale)]);

  // Zona de envío para el carrito (umbral gratis + coste estimado), deducida por
  // geo-IP (Vercel). El cookie pj_country (lo fija el proxy) es el respaldo
  // cuando la cabecera no viaja. Región = subdivisión ISO 3166-2 para distinguir
  // Canarias/Ceuta/Melilla dentro de ES. Ver lib/shipping.ts.
  const [headerList, cookieStore] = await Promise.all([headers(), cookies()]);
  const country =
    headerList.get("x-vercel-ip-country") ??
    cookieStore.get(COUNTRY_COOKIE)?.value ??
    "";
  const region = headerList.get("x-vercel-ip-country-region") ?? "";
  const zone = shippingZone(country, region);

  // Campaña con fecha (Black Friday / Cyber Monday): skin + barra + precios
  // tachados. Se evalúa en cada petición, así que entra y sale sola a su hora.
  // SALE_PREVIEW_AT (ISO, solo fuera de producción) simula otra fecha para
  // previsualizar una skin: SALE_PREVIEW_AT=2026-11-30T10:00:00Z pnpm dev
  const previewAt =
    process.env.NODE_ENV !== "production" && process.env.SALE_PREVIEW_AT
      ? Date.parse(process.env.SALE_PREVIEW_AT)
      : NaN;
  const sale = activeSale(Number.isNaN(previewAt) ? Date.now() : previewAt);

  // Descuento de bienvenida (barra de arriba + pop-up): no sale si ya nos dio su
  // email en este navegador (cookie pj_contact: la fija el alta y también llegar
  // desde un email nuestro con ?pj=), si ya lleva ese código o si viene con uno
  // de afiliado (no lo pisamos). En esos casos la barra es la de envío gratis.
  // La cookie pj_discount la fija el proxy al aterrizar con ?code=… y
  // applyDiscountCode la re-fija con la caducidad real de la promo.
  const pendingCode = cookieStore.get("pj_discount")?.value ?? null;
  const heldPromo = pendingCode ? await getPromotionByCode(pendingCode) : null;
  const identified = Boolean(cookieStore.get(IDENTITY_COOKIE)?.value);
  const welcomeOffer =
    offer &&
    !identified &&
    pendingCode !== offer.code &&
    heldPromo?.type !== "affiliate"
      ? offer
      : null;

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: baseUrl,
    logo: `${baseUrl}/icon.svg`,
  };
  const webSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${baseUrl}${localePrefix(locale)}`,
    inLanguage: locale,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}${browsePath(locale)}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang={locale}
      className={cn("dark store", "font-sans", interTight.variable)}
      data-skin={sale?.skin}
      data-known={identified || undefined}
    >
      <body className="bg-desk text-white selection:bg-orange-500 selection:text-white">
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "xgqyi46lw3");`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
        />
        <ShopifyScripts locale={locale} country={country} />
        <MetaPixel />
        {shopifyAnalyticsEnabled ? (
          <Suspense fallback={null}>
            <ShopifyPageView />
            <ShopifyCartEvents cartPromise={cart} />
          </Suspense>
        ) : null}
        <LocaleProvider
          locale={locale}
          dictionary={getClientDictionary(locale)}
        >
          <ShippingProvider zone={zone}>
            <SaleProvider sale={sale}>
              <RopesProvider ropes={ropes}>
                <CartProvider cartPromise={cart}>
                  <SiteHeader
                    bar={
                      sale ? (
                        <SaleBar sale={sale} />
                      ) : welcomeOffer ? (
                        <WelcomeOffer
                          code={welcomeOffer.code}
                          percentage={welcomeOffer.percentage}
                        />
                      ) : (
                        <FreeShippingBar />
                      )
                    }
                  >
                    <Navbar locale={locale} />
                  </SiteHeader>
                  <main>
                    {children}
                    {/* El pop-up ya da la bienvenida: los dos a la vez se tapan */}
                    {welcomeOffer ? null : <WelcomeToast />}
                  </main>
                  <DiscountCodeHandler />
                  <AttributionTracker />
                  <VisitTracker />
                </CartProvider>
              </RopesProvider>
            </SaleProvider>
          </ShippingProvider>
        </LocaleProvider>
        <Toaster closeButton />
      </body>
    </html>
  );
}
