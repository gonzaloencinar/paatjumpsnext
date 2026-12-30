"use client";

import clsx from "clsx";
import { addItem } from "components/cart/actions";
import { useDictionary } from "components/i18n/locale-context";
import { PillArrow, pillClass, PillLabel } from "components/pill";
import { Product, ProductVariant } from "lib/shopify/types";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { useCart } from "./cart-context";

function SubmitButton({
  availableForSale,
  selectedVariantId,
  label,
}: {
  availableForSale: boolean;
  selectedVariantId: string | undefined;
  label: string;
}) {
  const t = useDictionary();
  const buttonClasses = pillClass("brand", "h-14 w-full pr-1.5 text-base");
  const disabledClasses = "cursor-not-allowed opacity-60";

  if (!availableForSale) {
    return (
      <button disabled className={clsx(buttonClasses, disabledClasses)}>
        {t.cart.soldOut}
      </button>
    );
  }

  if (!selectedVariantId) {
    return (
      <button
        aria-label={t.cart.selectOption}
        disabled
        className={clsx(buttonClasses, disabledClasses)}
      >
        {t.cart.addToCart}
      </button>
    );
  }

  return (
    <button aria-label={label} className={buttonClasses}>
      <PillLabel>{label}</PillLabel>
      <PillArrow icon="plus" className="size-11" />
    </button>
  );
}

export type AddToCartForm = {
  selectedVariantId: string | undefined;
  message: string | null | undefined;
  label: string;
  action: () => Promise<void>;
};

// Variant resolution + optimistic add + server action, shared by every
// "add to cart" UI (main button, mobile sticky bar).
export function useAddToCartForm(product: Product): AddToCartForm {
  const t = useDictionary();
  const { variants } = product;
  const { addCartItem } = useCart();
  const searchParams = useSearchParams();
  const [message, formAction] = useActionState(addItem, null);

  const variant = variants.find((variant: ProductVariant) =>
    variant.selectedOptions.every(
      (option) => option.value === searchParams.get(option.name.toLowerCase()),
    ),
  );
  const defaultVariantId = variants.length === 1 ? variants[0]?.id : undefined;
  const selectedVariantId = variant?.id || defaultVariantId;
  const addItemAction = formAction.bind(null, selectedVariantId);
  const finalVariant = variants.find(
    (variant) => variant.id === selectedVariantId,
  )!;

  return {
    selectedVariantId,
    message,
    label: t.cart.addToCart,
    action: async () => {
      addCartItem(finalVariant, product);
      addItemAction();
    },
  };
}

export function AddToCart({
  product,
  form,
}: {
  product: Product;
  form: AddToCartForm;
}) {
  const { selectedVariantId, message, label, action } = form;

  return (
    <form action={action}>
      <SubmitButton
        availableForSale={product.availableForSale}
        selectedVariantId={selectedVariantId}
        label={label}
      />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
