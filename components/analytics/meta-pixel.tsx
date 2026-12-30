"use client";

import { metaItems, trackMeta } from "lib/meta-pixel";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// PageView en cada página, también en las navegaciones internas.
export function MetaPixel() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    trackMeta("PageView");
  }, [pathname]);
  return null;
}

// ViewContent de la ficha.
export function MetaViewContent({
  productId,
  variantId,
  title,
  price,
  currency,
}: {
  productId: string;
  variantId: string;
  title: string;
  price: number;
  currency: string;
}) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === productId) return;
    last.current = productId;
    trackMeta("ViewContent", {
      content_name: title,
      ...metaItems([{ productId, variantId, quantity: 1, price }], currency),
    });
  }, [productId, variantId, title, price, currency]);
  return null;
}
