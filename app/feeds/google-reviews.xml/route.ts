import { api } from "@/convex/_generated/api";
import { reviewFamily, type FeedReview } from "@/convex/lib/reviewDefs";
import { convexQuery } from "@/lib/convex/server";
import { defaultLocale } from "@/lib/i18n/config";
import { productPath } from "@/lib/i18n/routes";
import { feedError, feedItemId, xmlResponse, xmlTag } from "@/lib/merchant";
import { getProducts } from "@/lib/shopify";
import type { Product } from "@/lib/shopify/types";
import { baseUrl } from "@/lib/utils";
import { connection } from "next/server";

// Reseñas para el programa «Valoraciones de productos» de Google Merchant
// Center (formato 2.5). Google espera siempre la lista entera: la reseña que
// deja de salir aquí (oculta en /admin/reviews) se borra allí.
// Ver docs/merchant-center.md.

const BRAND = "Paat Jumps";

async function publishedReviews() {
  const reviews: FeedReview[] = [];
  let cursor: string | null = null;
  do {
    const result: {
      page: FeedReview[];
      isDone: boolean;
      continueCursor: string;
    } = await convexQuery(api.reviews.feed, {
      paginationOpts: { numItems: 200, cursor },
    });
    reviews.push(...result.page);
    cursor = result.isDone ? null : result.continueCursor;
  } while (cursor);
  return reviews;
}

const productUrl = (handle: string) =>
  `${baseUrl}${productPath(defaultLocale, handle)}`;

function reviewXml(review: FeedReview, products: Product[]) {
  // La reseña es del modelo: una sola vez, con todos sus colores.
  const family = products.filter(
    (p) => reviewFamily(p.handle) === reviewFamily(review.productHandle),
  );
  if (!family.length) return [];
  // La ficha del color comprado, o la de otro color si ya no se vende.
  const reviewed =
    family.find((p) => p.handle === review.productHandle) ?? family[0]!;
  return [
    [
      "<review>",
      xmlTag("review_id", review.id),
      `<reviewer>${xmlTag("name", review.author)}</reviewer>`,
      xmlTag("review_language", review.lang),
      xmlTag("review_timestamp", new Date(review.createdAt).toISOString()),
      xmlTag("title", review.title),
      xmlTag("content", review.body),
      `<review_url type="group">${productUrl(reviewed.handle)}#resenas</review_url>`,
      `<ratings><overall min="1" max="5">${review.rating}</overall></ratings>`,
      "<products>",
      ...family.map((product) =>
        [
          "<product><product_ids>",
          `<brands>${xmlTag("brand", BRAND)}</brands>`,
          `<offer_ids>${product.variants
            .map((v) => xmlTag("offer_id", feedItemId(product.id, v.id)))
            .join("")}</offer_ids>`,
          "</product_ids>",
          xmlTag("product_name", product.title),
          xmlTag("product_url", productUrl(product.handle)),
          "</product>",
        ].join(""),
      ),
      "</products>",
      "<is_spam>false</is_spam>",
      "<is_verified_purchase>true</is_verified_purchase>",
      "<is_incentivized_review>false</is_incentivized_review>",
      "<collection_method>post_fulfillment</collection_method>",
      "</review>",
    ]
      .filter(Boolean)
      .join("\n"),
  ];
}

export async function GET() {
  await connection();
  try {
    const [reviews, products] = await Promise.all([
      publishedReviews(),
      getProducts({ sortKey: "BEST_SELLING", locale: defaultLocale }),
    ]);
    if (!products.length) throw new Error("Shopify no devuelve productos");
    const items = reviews.flatMap((review) => reviewXml(review, products));
    return xmlResponse(
      [
        '<feed xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.google.com/shopping/reviews/schema/product/2.5/product_reviews.xsd">',
        "<version>2.5</version>",
        `<publisher>${xmlTag("name", BRAND)}</publisher>`,
        // Sin reseñas el bloque no va: el formato no lo admite vacío.
        ...(items.length ? ["<reviews>", ...items, "</reviews>"] : []),
        "</feed>",
      ].join("\n"),
    );
  } catch (error) {
    return feedError("reseñas", error);
  }
}
