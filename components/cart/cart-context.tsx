"use client";

import { trackMetaAddToCart } from "lib/meta-pixel";
import { cartRopeCounts, packSaving } from "lib/packs";
import type {
  Cart,
  CartItem,
  CartProduct,
  ProductVariant,
} from "lib/shopify/types";
import React, {
  createContext,
  use,
  useContext,
  useMemo,
  useOptimistic,
} from "react";

type UpdateType = "plus" | "minus" | "delete";

type CartAction =
  | {
      type: "UPDATE_ITEM";
      payload: { merchandiseId: string; updateType: UpdateType };
    }
  | {
      type: "ADD_ITEM";
      payload: { variant: ProductVariant; product: CartProduct };
    };

type CartContextType = {
  cartPromise: Promise<Cart | undefined>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// Precio de catálogo por unidad de una línea (sin descuentos de pack).
function unitPrice(item: CartItem): number {
  const { subtotalAmount, totalAmount } = item.cost;
  return Number((subtotalAmount ?? totalAmount).amount) / item.quantity;
}

function withQuantity(item: CartItem, quantity: number): CartItem {
  const { currencyCode } = item.cost.totalAmount;
  const amount = (unitPrice(item) * quantity).toFixed(2);
  return {
    ...item,
    quantity,
    cost: {
      subtotalAmount: { amount, currencyCode },
      totalAmount: { amount, currencyCode },
    },
  };
}

function updateCartItem(
  item: CartItem,
  updateType: UpdateType,
): CartItem | null {
  if (updateType === "delete") return null;

  const newQuantity =
    updateType === "plus" ? item.quantity + 1 : item.quantity - 1;
  return newQuantity === 0 ? null : withQuantity(item, newQuantity);
}

function createOrUpdateCartItem(
  existingItem: CartItem | undefined,
  variant: ProductVariant,
  product: CartProduct,
): CartItem {
  if (existingItem) {
    return withQuantity(existingItem, existingItem.quantity + 1);
  }

  return {
    id: undefined,
    quantity: 1,
    cost: { subtotalAmount: variant.price, totalAmount: variant.price },
    merchandise: {
      id: variant.id,
      title: variant.title,
      selectedOptions: variant.selectedOptions,
      product: {
        id: product.id,
        handle: product.handle,
        title: product.title,
        featuredImage: product.featuredImage,
        tags: product.tags,
      },
    },
  };
}

// Totales optimistas, con el ahorro del pack ya restado para que el importe no
// salte cuando responde Shopify. El ahorro se reparte entre las líneas a
// prorrata; el reparto exacto llega con la respuesta del servidor.
function withTotals(cart: Cart, items: CartItem[]): Cart {
  const currencyCode = items[0]?.cost.totalAmount.currencyCode ?? "EUR";
  const money = (value: number) => ({ amount: value.toFixed(2), currencyCode });

  const list = items.reduce((sum, i) => sum + unitPrice(i) * i.quantity, 0);
  const total = Math.max(list - packSaving(cartRopeCounts(items)), 0);
  const ratio = list > 0 ? total / list : 1;

  return {
    ...cart,
    lines: items.map((item) => {
      const subtotal = unitPrice(item) * item.quantity;
      return {
        ...item,
        cost: {
          subtotalAmount: money(subtotal),
          totalAmount: money(subtotal * ratio),
        },
      };
    }),
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    cost: {
      subtotalAmount: money(total),
      totalAmount: money(total),
      totalTaxAmount: money(0),
    },
  };
}

function createEmptyCart(): Cart {
  return {
    id: undefined,
    checkoutUrl: "",
    totalQuantity: 0,
    lines: [],
    discountCodes: [],
    discountAllocations: [],
    cost: {
      subtotalAmount: { amount: "0", currencyCode: "USD" },
      totalAmount: { amount: "0", currencyCode: "USD" },
      totalTaxAmount: { amount: "0", currencyCode: "USD" },
    },
  };
}

function cartReducer(state: Cart | undefined, action: CartAction): Cart {
  const currentCart = state || createEmptyCart();

  switch (action.type) {
    case "UPDATE_ITEM": {
      const { merchandiseId, updateType } = action.payload;
      const updatedLines = currentCart.lines
        .map((item) =>
          item.merchandise.id === merchandiseId
            ? updateCartItem(item, updateType)
            : item,
        )
        .filter(Boolean) as CartItem[];

      return withTotals(currentCart, updatedLines);
    }
    case "ADD_ITEM": {
      const { variant, product } = action.payload;
      const existingItem = currentCart.lines.find(
        (item) => item.merchandise.id === variant.id,
      );
      const updatedItem = createOrUpdateCartItem(
        existingItem,
        variant,
        product,
      );

      const updatedLines = existingItem
        ? currentCart.lines.map((item) =>
            item.merchandise.id === variant.id ? updatedItem : item,
          )
        : [...currentCart.lines, updatedItem];

      return withTotals(currentCart, updatedLines);
    }
    default:
      return currentCart;
  }
}

export function CartProvider({
  children,
  cartPromise,
}: {
  children: React.ReactNode;
  cartPromise: Promise<Cart | undefined>;
}) {
  return (
    <CartContext.Provider value={{ cartPromise }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }

  const initialCart = use(context.cartPromise);
  const [optimisticCart, updateOptimisticCart] = useOptimistic(
    initialCart,
    cartReducer,
  );

  const updateCartItem = (merchandiseId: string, updateType: UpdateType) => {
    updateOptimisticCart({
      type: "UPDATE_ITEM",
      payload: { merchandiseId, updateType },
    });
  };

  const addCartItem = (variant: ProductVariant, product: CartProduct) => {
    updateOptimisticCart({ type: "ADD_ITEM", payload: { variant, product } });
    trackMetaAddToCart(
      {
        productId: product.id,
        variantId: variant.id,
        quantity: 1,
        price: Number(variant.price.amount),
      },
      variant.price.currencyCode,
    );
  };

  return useMemo(
    () => ({
      cart: optimisticCart,
      updateCartItem,
      addCartItem,
    }),
    [optimisticCart],
  );
}
