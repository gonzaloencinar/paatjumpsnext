import {
  unstable_cacheLife as cacheLife,
  unstable_cacheTag as cacheTag,
} from "next/cache";
import { api } from "@/convex/_generated/api";
import type { ProductReviews } from "@/convex/lib/reviewDefs";
import { convexQuery } from "@/lib/convex/server";
import type { Locale } from "@/lib/i18n/config";
import { getProducts } from "@/lib/shopify";

export const REVIEWS_TAG = "reviews";

// Reseñas publicadas del modelo, o null si no hay. Un minuto de caché: es lo
// que tarda en verse una traducción recién hecha.
export async function getProductReviews(
  handle: string,
  locale: Locale,
): Promise<ProductReviews | null> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  cacheLife("minutes");
  try {
    const reviews = await convexQuery(api.reviews.forProduct, {
      handle,
      locale,
    });
    return reviews.count > 0 ? reviews : null;
  } catch (error) {
    // La ficha no se cae por las reseñas (ni el build que estrena la función,
    // porque Vercel compila antes de subirla a Convex).
    console.error("[reviews] forProduct", error);
    return null;
  }
}

export type OrderedProduct = {
  productId: number;
  handle: string;
  title: string;
  image: string | null;
};

// Las combas de un pedido que siguen en la tienda, una vez cada una.
export async function orderedProducts(
  lineItems: unknown,
  locale: Locale,
): Promise<OrderedProduct[]> {
  if (!Array.isArray(lineItems)) return [];
  const ids = new Set(
    (lineItems as { product_id?: number | null }[]).map((i) => i.product_id),
  );
  const products = await getProducts({ sortKey: "BEST_SELLING", locale });
  return products.flatMap((product) => {
    const productId = Number(product.id.split("/").pop());
    if (!ids.has(productId)) return [];
    return [
      {
        productId,
        handle: product.handle,
        title: product.title,
        image: product.featuredImage?.url ?? null,
      },
    ];
  });
}
