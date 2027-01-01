import { MetaViewContent } from "components/analytics/meta-pixel";
import { ShopifyProductView } from "components/analytics/shopify-events";
import { QuickAddButton } from "components/cart/quick-add-button";
import { GridTileImage } from "components/grid/tile";
import Footer from "components/layout/footer";
import { Authority } from "components/product/authority";
import { Gallery } from "components/product/gallery";
import { ProductDescription } from "components/product/product-description";
import { Reviews } from "components/product/reviews";
import { HIDDEN_PRODUCT_TAG } from "lib/constants";
import { isLocale, localePrefix, type Locale } from "lib/i18n/config";
import { browsePath, languageAlternates, productPath } from "lib/i18n/routes";
import { getDictionary } from "lib/i18n/dictionaries";
import { getProductReviews } from "lib/reviews/data";
import { getProduct, getProductRecommendations } from "lib/shopify";
import type { Image } from "lib/shopify/types";
import { baseUrl, truncateForMeta } from "lib/utils";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export async function generateMetadata(props: {
  params: Promise<{ locale: string; handle: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  if (!isLocale(params.locale)) return notFound();
  const locale = params.locale;
  const product = await getProduct(params.handle, locale);

  if (!product) return notFound();

  const { url, width, height, altText: alt } = product.featuredImage || {};
  const indexable = !product.tags.includes(HIDDEN_PRODUCT_TAG);

  return {
    title: product.seo.title || product.title,
    // Sin seo.description escrita en Shopify, recorta la descripción larga en
    // vez de volcarla entera (Google trunca en ~155 chars).
    description:
      product.seo.description || truncateForMeta(product.description),
    alternates: {
      canonical: productPath(locale, params.handle),
      languages: languageAlternates((l) => productPath(l, params.handle)),
    },
    robots: {
      index: indexable,
      follow: indexable,
      googleBot: {
        index: indexable,
        follow: indexable,
      },
    },
    openGraph: url
      ? {
          images: [
            {
              url,
              width,
              height,
              alt,
            },
          ],
        }
      : null,
  };
}

export default async function ProductPage(props: {
  params: Promise<{ locale: string; handle: string }>;
}) {
  const params = await props.params;
  if (!isLocale(params.locale)) return notFound();
  const locale = params.locale;
  const product = await getProduct(params.handle, locale);

  if (!product) return notFound();

  const t = getDictionary(locale);
  const productUrl = `${baseUrl}${productPath(locale, product.handle)}`;
  const availability = product.availableForSale
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  // El precio en el JSON-LD es lo que habilita el rich snippet de precio.
  // 1 producto = 1 color con precio único: Offer con `price`; AggregateOffer
  // (low/high) solo si algún día hay rango real entre variantes.
  const singlePrice = minVariantPrice.amount === maxVariantPrice.amount;
  const priceValidUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const reviews = await getProductReviews(product.handle, locale);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: truncateForMeta(product.description, 5000),
    image: product.images.slice(0, 5).map((image: Image) => image.url),
    url: productUrl,
    brand: { "@type": "Brand", name: "Paat Jumps" },
    // Estrellas en Google: siempre con el texto original de cada reseña.
    ...(reviews
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviews.average,
            reviewCount: reviews.count,
          },
          review: reviews.reviews.slice(0, 10).map((review) => ({
            "@type": "Review",
            author: { "@type": "Person", name: review.author },
            datePublished: new Date(review.createdAt)
              .toISOString()
              .slice(0, 10),
            reviewRating: { "@type": "Rating", ratingValue: review.rating },
            ...(review.title ? { name: review.title } : {}),
            reviewBody: review.body,
          })),
        }
      : {}),
    offers: singlePrice
      ? {
          "@type": "Offer",
          url: productUrl,
          price: minVariantPrice.amount,
          priceCurrency: minVariantPrice.currencyCode,
          availability,
          itemCondition: "https://schema.org/NewCondition",
          priceValidUntil,
        }
      : {
          "@type": "AggregateOffer",
          availability,
          priceCurrency: minVariantPrice.currencyCode,
          highPrice: maxVariantPrice.amount,
          lowPrice: minVariantPrice.amount,
          offerCount: product.variants.length,
        },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t.collection.breadcrumbHome,
        item: `${baseUrl}${localePrefix(locale)}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t.collection.breadcrumbCatalog,
        item: `${baseUrl}${browsePath(locale)}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.title,
        item: productUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Lleva texto escrito por clientes: que no pueda cerrar el script.
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      {product.variants[0] ? (
        <>
          <MetaViewContent
            productId={product.id}
            variantId={product.variants[0].id}
            title={product.title}
            price={Number(minVariantPrice.amount)}
            currency={minVariantPrice.currencyCode}
          />
          <ShopifyProductView
            id={product.id}
            title={product.title}
            variantId={product.variants[0].id}
            variantTitle={product.variants[0].title}
            amount={product.variants[0].price.amount}
            currencyCode={product.variants[0].price.currencyCode}
          />
        </>
      ) : null}
      <div className="mx-1.5 mt-1.5 md:mx-2.5 md:mt-2.5">
        <div className="glow-panel grain relative rounded-[20px] px-2 pt-20 pb-6 md:rounded-[24px] md:px-6 md:pt-24">
          <div className="relative z-10 mx-auto flex max-w-(--breakpoint-xl) flex-col gap-8 lg:flex-row lg:items-start lg:gap-14">
            {/* Las fotos se quedan fijas y solo se desplaza la columna de compra.
                El ancho máximo hace que foto + miniaturas quepan en pantalla. */}
            <div className="w-full lg:sticky lg:top-(--header-h) lg:basis-1/2">
              <div className="lg:mx-auto lg:max-w-[max(360px,calc((100svh-var(--header-h)-2.5rem)/1.22))]">
                <Suspense
                  fallback={
                    <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-cell" />
                  }
                >
                  <Gallery
                    images={product.images.slice(0, 5).map((image: Image) => ({
                      src: image.url,
                      altText: image.altText,
                    }))}
                  />
                </Suspense>
              </div>
            </div>

            <div className="px-3 lg:basis-1/2 lg:px-0 lg:py-6">
              <Suspense fallback={null}>
                <ProductDescription product={product} locale={locale} />
              </Suspense>
            </div>
          </div>
        </div>
        <Reviews handle={product.handle} locale={locale} />
        <Authority locale={locale} />
        <RelatedProducts id={product.id} locale={locale} />
      </div>
      <Footer locale={locale} />
    </>
  );
}

async function RelatedProducts({ id, locale }: { id: string; locale: Locale }) {
  const relatedProducts = await getProductRecommendations(id, locale);

  if (!relatedProducts.length) return null;

  const t = getDictionary(locale);

  return (
    <div className="px-2 py-16 md:px-6 md:py-24">
      <h2 className="display-2 mb-8">{t.product.related}</h2>
      <ul className="flex w-full gap-2.5 overflow-x-auto [scrollbar-width:none]">
        {relatedProducts.map((product) => (
          <li
            key={product.handle}
            className="relative aspect-square w-full flex-none min-[475px]:w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5"
          >
            <Link
              className="relative h-full w-full"
              href={productPath(locale, product.handle)}
              prefetch={true}
            >
              <GridTileImage
                alt={product.title}
                label={{
                  title: product.title,
                  amount: product.priceRange.maxVariantPrice.amount,
                  currencyCode: product.priceRange.maxVariantPrice.currencyCode,
                }}
                src={product.featuredImage?.url}
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, (min-width: 475px) 50vw, 100vw"
              />
            </Link>
            <QuickAddButton product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
