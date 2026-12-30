// Packs de combas (upselling 2/3 combas y cross-selling segmentada + PVC).
//
// El descuento REAL lo aplican descuentos automáticos de Shopify creados con
// tools/packs/sync-discounts.mjs; aquí está el espejo que pinta la web. Los
// precios se cambian en lib/packs.json y después hay que pasar el script.
import config, { packSavingCents, type RopeFamily } from "./pack-math.mjs";
import type { CartItem, CartProduct, ProductVariant } from "./shopify/types";

export type { RopeFamily };

// Lo mínimo de cada comba para elegir color y añadirla al carrito.
export type Rope = {
  family: RopeFamily;
  color: string;
  price: number;
  variant: ProductVariant;
  product: CartProduct;
};

export type RopeCounts = Record<RopeFamily, number>;

export const ROPE_FAMILIES = Object.keys(config.families) as RopeFamily[];

export function ropeCollection(family: RopeFamily): string {
  return config.families[family].collectionHandle;
}

export function otherFamily(family: RopeFamily): RopeFamily {
  return family === "segmentada" ? "pvc" : "segmentada";
}

export function ropeFamily(tags: string[] | undefined): RopeFamily | null {
  return (
    ROPE_FAMILIES.find((f) => tags?.includes(config.families[f].tag)) ?? null
  );
}

// Ahorro del pack en euros para estas cantidades.
export function packSaving(counts: RopeCounts): number {
  return packSavingCents(counts.segmentada, counts.pvc) / 100;
}

export function countRopes(families: (RopeFamily | null)[]): RopeCounts {
  const counts: RopeCounts = { segmentada: 0, pvc: 0 };
  for (const family of families) if (family) counts[family] += 1;
  return counts;
}

export function cartRopeCounts(lines: CartItem[]): RopeCounts {
  const counts: RopeCounts = { segmentada: 0, pvc: 0 };
  for (const line of lines) {
    const family = ropeFamily(line.merchandise.product.tags);
    if (family) counts[family] += line.quantity;
  }
  return counts;
}

// Lo que cuesta añadir una comba más a lo que ya hay, con el pack resultante.
export function nextRopeOffer(
  counts: RopeCounts,
  family: RopeFamily,
  unitPrice: number,
) {
  const next = { ...counts, [family]: counts[family] + 1 };
  const saving = packSaving(next) - packSaving(counts);
  return {
    price: unitPrice - saving,
    saving,
    percentage: Math.round((saving / unitPrice) * 100),
  };
}
