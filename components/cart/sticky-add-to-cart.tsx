"use client";

import clsx from "clsx";
import type { AddToCartForm } from "components/cart/add-to-cart";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import Price from "components/price";
import { formatEuros } from "lib/i18n/money";
import { Product } from "lib/shopify/types";
import { useEffect, useState } from "react";

/**
 * Mobile-only sticky bottom bar for the product page: price + compact
 * "Añadir al carrito", visible without scrolling past the gallery.
 * Desktop already shows the main button above the fold, so it's hidden there.
 */
export function StickyAddToCart({
  product,
  form,
  pack,
}: {
  product: Product;
  form: AddToCartForm;
  // Pack elegido en la ficha: sustituye al título y al precio de la comba.
  pack?: { title: string; total: number };
}) {
  const { selectedVariantId, message, label, action } = form;
  const locale = useLocale();
  // Se retira al llegar al pie: allí solo taparía sus enlaces.
  const [overFooter, setOverFooter] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOverFooter(Boolean(entry?.isIntersecting)),
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const t = useDictionary();
  const disabled = !product.availableForSale || !selectedVariantId;

  return (
    <div
      inert={overFooter}
      className={clsx(
        "fixed inset-x-2.5 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 rounded-full bg-[#292524] shadow-lg shadow-black/40 transition duration-300 motion-reduce:transition-none md:hidden",
        overFooter && "translate-y-[calc(100%+40px)] opacity-0",
      )}
    >
      <form
        action={action}
        className="flex items-center justify-between gap-4 py-1.5 pr-1.5 pl-6"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {pack?.title ?? product.title}
          </p>
          {pack ? (
            <p className="text-sm text-white/70">
              {formatEuros(locale, pack.total)}
            </p>
          ) : (
            <Price
              className="text-sm text-white/70"
              amount={product.priceRange.maxVariantPrice.amount}
              sale
              currencyCode={product.priceRange.maxVariantPrice.currencyCode}
            />
          )}
        </div>
        <button
          disabled={disabled}
          aria-label={product.availableForSale ? label : t.cart.soldOut}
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
