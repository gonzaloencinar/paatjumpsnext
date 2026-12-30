import { api } from "@/convex/_generated/api";
import Footer from "components/layout/footer";
import { PillArrow, PillLabel, pillClass } from "components/pill";
import { ReviewForm } from "components/reviews/review-form";
import { convexQuery } from "lib/convex/server";
import { isLocale } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";
import { fill } from "lib/i18n/fill";
import { browsePath } from "lib/i18n/routes";
import { orderedProducts } from "lib/reviews/data";
import { verifyReviewToken } from "lib/reviews/link";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

// /resenas?t=<token>: quien compró puntúa las combas de su pedido. El enlace va
// en los emails del flujo de reseñas.

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  return {
    title: getDictionary(locale).reviews.formTitle,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function ReviewPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  const { t: rawToken } = await props.searchParams;
  const token = typeof rawToken === "string" ? rawToken : "";
  const orderId = verifyReviewToken(token);
  const order =
    orderId === null
      ? null
      : await convexQuery(api.reviews.forOrder, { orderId });
  const products = await orderedProducts(order?.lineItems, locale);
  const t = getDictionary(locale).reviews;

  return (
    <>
      <div className="mx-auto max-w-2xl px-4 pt-28 pb-20 md:pt-32">
        {order && products.length > 0 ? (
          <>
            <h1 className="text-4xl leading-none font-semibold tracking-[-0.045em] text-balance md:text-5xl">
              {order.firstName
                ? fill(t.formHello, { name: order.firstName })
                : t.formTitle}
            </h1>
            <p className="mt-4 text-lg text-white/85">{t.formIntro}</p>
            <ReviewForm
              token={token}
              author={order.author}
              items={products.map((product) => ({
                ...product,
                review:
                  order.reviews.find(
                    (r) => r.productId === product.productId,
                  ) ?? null,
              }))}
            />
          </>
        ) : (
          <>
            <h1 className="text-4xl leading-none font-semibold tracking-[-0.045em] text-balance">
              {t.badTitle}
            </h1>
            <p className="mt-4 text-lg text-white/85">{t.badBody}</p>
            <Link
              href={browsePath(locale)}
              className={pillClass("brand", "mt-8")}
            >
              <PillLabel>{t.shop}</PillLabel>
              <PillArrow />
            </Link>
          </>
        )}
      </div>
      <Footer locale={locale} />
    </>
  );
}
