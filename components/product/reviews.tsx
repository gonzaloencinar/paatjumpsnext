import type { ProductReviews } from "@/convex/lib/reviewDefs";
import { ReviewList } from "components/reviews/review-list";
import { Stars } from "components/reviews/stars";
import { localeTag, type Locale } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";
import { fill } from "lib/i18n/fill";
import { getProductReviews } from "lib/reviews/data";
import { getProducts } from "lib/shopify";

const oneDecimal = (value: number, locale: Locale) =>
  new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);

function countLabel({ count }: ProductReviews, locale: Locale) {
  const t = getDictionary(locale).reviews;
  return count === 1 ? t.countOne : fill(t.count, { count });
}

// Nota bajo el título de la ficha: baja a las reseñas.
export async function ReviewsSummary({
  handle,
  locale,
}: {
  handle: string;
  locale: Locale;
}) {
  const reviews = await getProductReviews(handle, locale);
  if (!reviews) return null;
  const rating = oneDecimal(reviews.average, locale);
  return (
    <a
      href="#resenas"
      className="inline-flex items-center gap-2 self-start text-[15px] transition-colors hover:text-orange-400"
    >
      <Stars rating={reviews.average} />
      <span className="sr-only">
        {fill(getDictionary(locale).reviews.outOf, { rating })}
      </span>
      <span aria-hidden className="font-semibold tabular-nums">
        {rating}
      </span>
      <span className="text-white/80">({countLabel(reviews, locale)})</span>
    </a>
  );
}

// Reseñas de la ficha. Sin ninguna publicada no se pinta nada.
export async function Reviews({
  handle,
  locale,
}: {
  handle: string;
  locale: Locale;
}) {
  const reviews = await getProductReviews(handle, locale);
  if (!reviews) return null;
  const t = getDictionary(locale).reviews;

  // Color que compró cada persona, en el idioma de la página.
  const products = await getProducts({ sortKey: "BEST_SELLING", locale });
  const colors = Object.fromEntries(
    products.map((p) => [p.handle, p.color?.value ?? p.title]),
  );
  const date = new Intl.DateTimeFormat(localeTag(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Madrid",
  });

  return (
    <section
      id="resenas"
      aria-labelledby="reviews-heading"
      className="scroll-mt-(--header-h) px-2 pt-16 md:px-6 md:pt-24"
    >
      <h2 id="reviews-heading" className="display-2">
        {t.heading}
      </h2>
      <div className="mt-8 grid items-start gap-1.5 md:gap-2.5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="rounded-[16px] bg-panel p-5 md:rounded-[20px] md:p-6">
          <div className="flex items-center gap-4">
            <span className="text-6xl leading-none font-semibold tracking-[-0.045em] tabular-nums">
              {oneDecimal(reviews.average, locale)}
            </span>
            <div className="flex flex-col gap-1.5">
              <Stars rating={reviews.average} className="size-5" />
              <span className="text-[15px] text-white/80">
                {countLabel(reviews, locale)}
              </span>
            </div>
          </div>
          <ul className="mt-6 flex flex-col gap-2 text-sm tabular-nums">
            {[5, 4, 3, 2, 1].map((stars) => {
              const n = reviews.distribution[stars - 1] ?? 0;
              return (
                <li key={stars} className="flex items-center gap-3">
                  <span className="sr-only">
                    {fill(t.outOf, { rating: stars })}: {n}
                  </span>
                  <span aria-hidden className="w-2.5 text-right">
                    {stars}
                  </span>
                  <span
                    aria-hidden
                    className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
                  >
                    <span
                      className="block h-full rounded-full bg-orange-500"
                      style={{ width: `${(n / reviews.count) * 100}%` }}
                    />
                  </span>
                  <span aria-hidden className="w-6 text-white/80">
                    {n}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-white/75">
            {t.policy}
          </p>
        </div>
        <ReviewList
          reviews={reviews.reviews.map((review) => ({
            ...review,
            date: date.format(review.createdAt),
            color: colors[review.productHandle] ?? null,
          }))}
        />
      </div>
    </section>
  );
}
