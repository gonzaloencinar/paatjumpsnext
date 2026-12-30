"use client";

import { addItems } from "components/cart/actions";
import {
  AddToCart,
  useAddToCartForm,
  type AddToCartForm,
} from "components/cart/add-to-cart";
import { useCart } from "components/cart/cart-context";
import { StickyAddToCart } from "components/cart/sticky-add-to-cart";
import { useDictionary } from "components/i18n/locale-context";
import { fill } from "lib/i18n/fill";
import type { Product } from "lib/shopify/types";
import { useActionState } from "react";
import { PackOptions } from "./pack-options";
import { StockAlertForm } from "./stock-alert-form";
import { usePackChoice } from "./use-pack-choice";

// Packs + botón principal + barra sticky de móvil, compartiendo la elección.
export function BuyBox({
  product,
  stockAlerts,
}: {
  product: Product;
  stockAlerts: boolean; // flujo "vuelve a haber" encendido
}) {
  const t = useDictionary();
  const { addCartItem } = useCart();
  const single = useAddToCartForm(product);
  const choice = usePackChoice(product);
  const [message, addPack] = useActionState(addItems, null);

  const isPack = choice !== null && choice.slots.length > 1;
  const form: AddToCartForm = isPack
    ? {
        selectedVariantId: choice.slots[0]!.variant.id,
        message: message ? t.packs.error : null,
        label: t.packs.addPack,
        action: async () => {
          choice.slots.forEach((r) => addCartItem(r.variant, r.product));
          addPack(choice.slots.map((r) => r.variant.id));
        },
      }
    : single;

  return (
    <>
      {choice ? <PackOptions choice={choice} /> : null}
      <AddToCart product={product} form={form} />
      {!product.availableForSale && stockAlerts ? (
        <StockAlertForm handle={product.handle} />
      ) : null}
      <StickyAddToCart
        product={product}
        form={form}
        pack={
          isPack
            ? {
                title: fill(t.packs.packPrice, { n: choice.slots.length }),
                total: choice.selected.total,
              }
            : undefined
        }
      />
    </>
  );
}
