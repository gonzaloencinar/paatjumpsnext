"use client";

import { localeFromPath } from "lib/i18n/config";
import { publicToInternal, stripLocale } from "lib/i18n/routes";
import { publishShopify } from "lib/shopify-analytics";
import type { Cart, CartItem } from "lib/shopify/types";
import { usePathname, useSearchParams } from "next/navigation";
import { use, useEffect, useRef } from "react";

// Shopify exige marca en cada producto; todos los de la tienda llevan esta.
const VENDOR = "Paat Jumps";

// Visita a cualquier página. Ficha, categoría y búsqueda mandan su propio
// evento, que ya cuenta como visita.
export function ShopifyPageView() {
  const pathname = usePathname();
  const query = useSearchParams().get("q");
  const last = useRef<string | null>(null);
  useEffect(() => {
    const key = `${pathname}?${query ?? ""}`;
    if (last.current === key) return;
    last.current = key;
    const locale = localeFromPath(pathname);
    const route = publicToInternal(locale, stripLocale(locale, pathname));
    if (/^\/(product|search)\/./.test(route)) return;
    if (route === "/search" && query) return;
    publishShopify("page_viewed");
  }, [pathname, query]);
  return null;
}

export function ShopifyProductView({
  id,
  title,
  variantId,
  variantTitle,
  amount,
  currencyCode,
}: {
  id: string;
  title: string;
  variantId: string;
  variantTitle: string;
  amount: string;
  currencyCode: string;
}) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === id) return;
    last.current = id;
    publishShopify("product_viewed", {
      products: [
        {
          id,
          title,
          vendor: VENDOR,
          variantId,
          variantTitle,
          quantity: 1,
          price: { amount, currencyCode: currencyCode as "EUR" },
        },
      ],
    });
  }, [id, title, variantId, variantTitle, amount, currencyCode]);
  return null;
}

export function ShopifyCollectionView({
  id,
  handle,
}: {
  id: string;
  handle: string;
}) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === id) return;
    last.current = id;
    publishShopify("collection_viewed", { collection: { id, handle } });
  }, [id, handle]);
  return null;
}

export function ShopifySearchView({ term }: { term: string }) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === term) return;
    last.current = term;
    publishShopify("search_viewed", { searchTerm: term });
  }, [term]);
  return null;
}

// Añadidos al carrito, comparando el carrito que confirma Shopify con el
// anterior. Cubre todos los botones: ficha, packs, tarjetas y el propio carrito.
export function ShopifyCartEvents({
  cartPromise,
}: {
  cartPromise: Promise<Cart | undefined>;
}) {
  const cart = use(cartPromise);
  const previous = useRef<Cart | null | undefined>(null);
  useEffect(() => {
    const before = previous.current;
    previous.current = cart;
    // null: primera carga, lo que ya había en el carrito no es un añadido.
    if (before === null || !cart?.id) return;
    for (const line of cart.lines) {
      const old = before?.lines.find((item) => item.id === line.id);
      if (line.quantity <= (old?.quantity ?? 0)) continue;
      publishShopify("product_added_to_cart", {
        cart: { id: cart.id, updatedAt: new Date().toISOString(), lines: {} },
        prevCart: null,
        currentLine: analyticsLine(line),
      });
    }
  }, [cart]);
  return null;
}

function analyticsLine(line: CartItem) {
  const { id, title, product } = line.merchandise;
  const { amount, currencyCode } =
    line.cost.subtotalAmount ?? line.cost.totalAmount;
  return {
    id: line.id!,
    quantity: line.quantity,
    merchandise: {
      id,
      title,
      price: {
        amount: (Number(amount) / line.quantity).toFixed(2),
        currencyCode,
      },
      product: {
        id: product.id,
        title: product.title,
        vendor: VENDOR,
        handle: product.handle,
      },
    },
  };
}
