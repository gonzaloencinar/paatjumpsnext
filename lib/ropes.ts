import type { Locale } from "lib/i18n/config";
import { ROPE_FAMILIES, ropeCollection, type Rope } from "lib/packs";
import { getCollectionProducts } from "lib/shopify";

// Todas las combas disponibles, en versión ligera, para los selectores de color
// de los packs (ficha y carrito). getCollectionProducts ya está cacheado. Si
// Shopify falla, la tienda sigue funcionando sin packs.
export async function getRopes(locale: Locale): Promise<Rope[]> {
  try {
    const perFamily = await Promise.all(
      ROPE_FAMILIES.map(async (family) => {
        const products = await getCollectionProducts({
          collection: ropeCollection(family),
          locale,
        });
        return products.flatMap((product): Rope[] => {
          const variant = product.variants[0];
          if (
            !product.availableForSale ||
            product.variants.length !== 1 ||
            !variant
          ) {
            return [];
          }
          const { id, handle, title, featuredImage, tags } = product;
          return [
            {
              family,
              color: product.color?.value ?? title,
              price: Number(variant.price.amount),
              variant,
              product: { id, handle, title, featuredImage, tags },
            },
          ];
        });
      }),
    );
    return perFamily.flat();
  } catch (error) {
    console.error("[packs] no se pudo cargar el catálogo de combas", error);
    return [];
  }
}
