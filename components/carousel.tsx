import { QuickAddButton } from "components/cart/quick-add-button";
import { PillArrow, pillClass, PillLabel } from "components/pill";
import { defaultLocale, type Locale } from "lib/i18n/config";
import { browsePath, productPath } from "lib/i18n/routes";
import { getDictionary } from "lib/i18n/dictionaries";
import { getCollectionProducts } from "lib/shopify";
import Link from "next/link";
import { GridTileImage } from "./grid/tile";

export async function Carousel({
  locale = defaultLocale,
}: {
  locale?: Locale;
}) {
  // Collections that start with `hidden-*` are hidden from the search page.
  const products = await getCollectionProducts({
    collection: "hidden-homepage-carousel",
    locale,
  });

  if (!products?.length) return null;

  const t = getDictionary(locale);

  // Purposefully duplicating products to make the carousel loop and not run out of products on wide screens.
  const carouselProducts = [...products, ...products, ...products];

  return (
    <section className="w-full py-16 md:py-24">
      <div className="mx-auto mb-10 flex w-full max-w-(--breakpoint-2xl) flex-wrap items-end justify-between gap-6 px-6 md:px-12">
        <h2 className="display-2 max-w-xl text-white">
          {t.carousel.headingPrefix}{" "}
          <span className="text-orange-500">{t.carousel.headingHighlight}</span>
        </h2>
        <Link
          href={browsePath(locale)}
          prefetch={true}
          className={pillClass("soft")}
        >
          <PillLabel>{t.carousel.viewAll}</PillLabel>
          <PillArrow />
        </Link>
      </div>
      <div className="fade-x w-full overflow-x-auto [scrollbar-width:none]">
        <ul className="flex gap-4 pr-4 motion-safe:animate-carousel motion-safe:hover:[animation-play-state:paused]">
          {carouselProducts.map((product, i) => (
            <li
              key={`${product.handle}${i}`}
              // Copies 2 and 3 only exist for the infinite scroll effect — hide
              // them from the accessibility tree and the tab order.
              aria-hidden={i >= products.length || undefined}
              className="relative aspect-square w-2/3 max-w-[350px] flex-none md:w-1/3"
            >
              <Link
                href={productPath(locale, product.handle)}
                className="relative block h-full w-full"
                tabIndex={i >= products.length ? -1 : undefined}
              >
                <GridTileImage
                  alt={product.title}
                  label={{
                    title: product.title,
                    amount: product.priceRange.maxVariantPrice.amount,
                    currencyCode:
                      product.priceRange.maxVariantPrice.currencyCode,
                  }}
                  src={product.featuredImage?.url}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                />
              </Link>
              {/* Solo en las copias reales: las duplicadas del loop son aria-hidden */}
              {i < products.length ? (
                <QuickAddButton product={product} />
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
