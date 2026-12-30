import type { Product } from "@/lib/shopify/types";

export type OrderedProduct = {
  productId: number;
  handle: string;
  title: string;
  image: string | null;
};

// De todo el catálogo, lo que hay en las líneas de un pedido.
export function pickOrdered(
  products: Product[],
  lineItems: unknown,
): OrderedProduct[] {
  if (!Array.isArray(lineItems)) return [];
  const ids = new Set(
    (lineItems as { product_id?: number | null }[]).map((i) => i.product_id),
  );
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
