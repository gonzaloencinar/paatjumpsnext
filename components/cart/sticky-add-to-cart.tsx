"use client";

import clsx from "clsx";
import { useAddToCartForm } from "components/cart/add-to-cart";
import { useDictionary } from "components/i18n/locale-context";
import Price from "components/price";
import { Product } from "lib/shopify/types";

/**
 * Mobile-only sticky bottom bar for the product page: price + compact
 * "Añadir al carrito", visible without scrolling past the gallery.
 * Desktop already shows the main button above the fold, so it's hidden there.
 */
export function StickyAddToCart({ product }: { product: Product }) {
  const { selectedVariantId, message, action } = useAddToCartForm(product);
  const t = useDictionary();
  const disabled = !product.availableForSale || !selectedVariantId;

  return (
    <div className="fixed inset-x-2.5 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 rounded-full bg-[#292524]/90 backdrop-blur-lg md:hidden">
      <form
        action={action}
        className="flex items-center justify-between gap-4 py-1.5 pr-1.5 pl-6"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {product.title}
          </p>
          <Price
            className="text-sm text-white/70"
            amount={product.priceRange.maxVariantPrice.amount}
            sale
            currencyCode={product.priceRange.maxVariantPrice.currencyCode}
          />
        </div>
        <button
          disabled={disabled}
          aria-label={
            product.availableForSale ? t.cart.addToCart : t.cart.soldOut
          }
          className={clsx(
            "flex-none rounded-full bg-orange-600 px-5 py-3.5 text-sm font-medium text-white transition",
            disabled
              ? "cursor-not-allowed opacity-60"
              : "hover:bg-orange-500 active:scale-[0.98]",
          )}
        >
          {product.availableForSale ? t.cart.addToCart : t.cart.soldOut}
        </button>
        <p aria-live="polite" className="sr-only" role="status">
          {message}
        </p>
      </form>
    </div>
  );
}
