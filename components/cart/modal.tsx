"use client";

import clsx from "clsx";
import { Dialog, Transition } from "@headlessui/react";
import { ShoppingCartIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import LoadingDots from "components/loading-dots";
import Price from "components/price";
import { DEFAULT_OPTION } from "lib/constants";
import { localeTag } from "lib/i18n/config";
import { fill } from "lib/i18n/fill";
import { productPath } from "lib/i18n/routes";
// import { metaItems, trackMeta } from "lib/meta-pixel"; // InitiateCheckout, abajo
import { cartRopeCounts } from "lib/packs";
import { ES_MAINLAND_THRESHOLD } from "lib/shipping";
import { createUrl } from "lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createCartAndSetCookie, redirectToCheckout } from "./actions";
import { useCart } from "./cart-context";
import { CartUpsell } from "./cart-upsell";
import { DeleteItemButton } from "./delete-item-button";
import { EditItemQuantityButton } from "./edit-item-quantity-button";
import { FreeShippingProgress } from "./free-shipping-progress";
import OpenCart from "./open-cart";
import { useShippingZone } from "./shipping-context";

type MerchandiseSearchParams = {
  [key: string]: string;
};

export default function CartModal() {
  const { cart, updateCartItem, addCartItem } = useCart();
  const locale = useLocale();
  const t = useDictionary();
  // Zona de envío según geo-IP (lib/shipping.ts): Península/Baleares gratis
  // desde 35 € (si no 5,90 €), Canarias/Ceuta/Melilla y UE/UK gratis desde
  // 100 € (si no 14,90 €). null = destino sin envío gratis → ocultamos la UI.
  const zone = useShippingZone();
  const showFreeShipping = zone !== null;

  // Shopify mide el umbral con el importe ya rebajado por packs y códigos.
  const shippingBase = cart ? Number(cart.cost.totalAmount.amount) : 0;
  const currencyCode = cart?.cost.subtotalAmount.currencyCode ?? "EUR";
  const qualifiesFreeShipping = zone !== null && shippingBase >= zone.threshold;
  // Código promocional aplicado al carrito (llegó por enlace ?code=… o pegado).
  const appliedCode =
    cart?.discountCodes?.find((d) => d.applicable)?.code ?? null;
  // Descuentos a nivel de carrito: el automático de campaña (Black Friday −20%,
  // lib/sale.ts) va en su propia fila; el resto es del código aplicado.
  const allocations = cart?.discountAllocations ?? [];
  const isAutomatic = (a: (typeof allocations)[number]) =>
    a.__typename === "CartAutomaticDiscountAllocation";
  const sumAmounts = (list: typeof allocations) =>
    list.reduce((sum, a) => sum + Number(a.discountedAmount.amount), 0);
  const automaticAllocations = allocations.filter(isAutomatic);
  const automaticAmount = sumAmounts(automaticAllocations);
  const automaticTitle = automaticAllocations[0]?.title ?? null;
  const discountAmount = sumAmounts(allocations.filter((a) => !isAutomatic(a)));
  // Ahorro de los packs (lib/packs.ts): descuentos de línea de Shopify.
  const listTotal = (cart?.lines ?? []).reduce(
    (sum, l) =>
      sum + Number((l.cost.subtotalAmount ?? l.cost.totalAmount).amount),
    0,
  );
  const packAmount =
    listTotal -
    (cart?.lines ?? []).reduce(
      (sum, l) => sum + Number(l.cost.totalAmount.amount),
      0,
    );
  // Con una comba en el carrito, cualquier pack supera los 35 € peninsulares.
  const ropes = cartRopeCounts(cart?.lines ?? []);
  const packReachesShipping =
    zone?.threshold === ES_MAINLAND_THRESHOLD &&
    ropes.segmentada + ropes.pvc > 0;
  const formatMoney = (value: number) =>
    new Intl.NumberFormat(localeTag(locale), {
      style: "currency",
      currency: currencyCode,
      currencyDisplay: "narrowSymbol",
    }).format(value);

  const [isOpen, setIsOpen] = useState(false);
  const quantityRef = useRef(cart?.totalQuantity);
  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  useEffect(() => {
    if (!cart) {
      createCartAndSetCookie();
    }
  }, [cart]);

  useEffect(() => {
    if (
      cart?.totalQuantity &&
      cart?.totalQuantity !== quantityRef.current &&
      cart?.totalQuantity > 0
    ) {
      if (!isOpen) {
        setIsOpen(true);
      }
      quantityRef.current = cart?.totalQuantity;
    }
  }, [isOpen, cart?.totalQuantity, quantityRef]);

  return (
    <>
      <button
        aria-label={
          cart?.totalQuantity
            ? `${t.cart.open} (${cart.totalQuantity})`
            : t.cart.open
        }
        onClick={openCart}
        className="rounded-full"
      >
        <OpenCart label={t.cart.short} quantity={cart?.totalQuantity} />
      </button>
      <Transition show={isOpen}>
        <Dialog onClose={closeCart} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="opacity-0 backdrop-blur-none"
            enterTo="opacity-100 backdrop-blur-[.5px]"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="opacity-100 backdrop-blur-[.5px]"
            leaveTo="opacity-0 backdrop-blur-none"
          >
            <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="translate-x-[calc(100%+20px)]"
            enterTo="translate-x-0"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-[calc(100%+20px)]"
          >
            <Dialog.Panel className="fixed inset-y-2.5 right-2.5 flex w-[calc(100%-20px)] flex-col rounded-[24px] bg-panel p-4 text-white shadow-2xl md:w-[420px]">
              <div className="flex items-center justify-between">
                <p className="pl-1 text-2xl font-semibold tracking-[-0.045em]">
                  {t.cart.title}
                </p>
                <button aria-label={t.cart.close} onClick={closeCart}>
                  <CloseCart />
                </button>
              </div>

              {!cart || cart.lines.length === 0 ? (
                <div className="mt-20 flex w-full flex-col items-center justify-center overflow-hidden">
                  <ShoppingCartIcon className="h-16" />
                  <p className="mt-6 text-center text-2xl font-bold">
                    {t.cart.empty}
                  </p>
                </div>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col justify-between">
                  <ul className="flex min-h-0 grow flex-col gap-2 overflow-auto py-4">
                    {cart.lines
                      .sort((a, b) =>
                        a.merchandise.product.title.localeCompare(
                          b.merchandise.product.title,
                        ),
                      )
                      .map((item, i) => {
                        const merchandiseSearchParams =
                          {} as MerchandiseSearchParams;

                        item.merchandise.selectedOptions.forEach(
                          ({ name, value }) => {
                            if (value !== DEFAULT_OPTION) {
                              merchandiseSearchParams[name.toLowerCase()] =
                                value;
                            }
                          },
                        );

                        const merchandiseUrl = createUrl(
                          productPath(locale, item.merchandise.product.handle),
                          new URLSearchParams(merchandiseSearchParams),
                        );

                        return (
                          <li
                            key={i}
                            className="flex w-full flex-none flex-col rounded-[18px] bg-cell"
                          >
                            <div className="relative flex w-full flex-row justify-between p-3">
                              <div className="absolute z-40 -ml-1 -mt-1">
                                <DeleteItemButton
                                  item={item}
                                  optimisticUpdate={updateCartItem}
                                />
                              </div>
                              <div className="flex flex-row">
                                <div className="relative h-16 w-16 flex-none overflow-hidden rounded-[12px] bg-panel">
                                  <Image
                                    className="h-full w-full object-cover"
                                    width={64}
                                    height={64}
                                    alt={
                                      item.merchandise.product.featuredImage
                                        .altText ||
                                      item.merchandise.product.title
                                    }
                                    src={
                                      item.merchandise.product.featuredImage.url
                                    }
                                  />
                                </div>
                                <Link
                                  href={merchandiseUrl}
                                  onClick={closeCart}
                                  className="z-30 ml-3 flex flex-row space-x-4"
                                >
                                  <div className="flex flex-1 flex-col text-base">
                                    <span className="leading-tight">
                                      {item.merchandise.product.title}
                                    </span>
                                    {item.merchandise.title !==
                                    DEFAULT_OPTION ? (
                                      <p className="text-sm text-white/60">
                                        {item.merchandise.title}
                                      </p>
                                    ) : null}
                                  </div>
                                </Link>
                              </div>
                              <div className="flex h-16 flex-col justify-between">
                                <div className="text-right text-sm">
                                  {item.cost.subtotalAmount &&
                                  Number(item.cost.subtotalAmount.amount) >
                                    Number(item.cost.totalAmount.amount) ? (
                                    <s className="mr-1.5 text-white/60">
                                      {formatMoney(
                                        Number(item.cost.subtotalAmount.amount),
                                      )}
                                    </s>
                                  ) : null}
                                  {formatMoney(
                                    Number(item.cost.totalAmount.amount),
                                  )}
                                </div>
                                <div className="ml-auto flex h-9 flex-row items-center rounded-full bg-black/30">
                                  <EditItemQuantityButton
                                    item={item}
                                    type="minus"
                                    optimisticUpdate={updateCartItem}
                                  />
                                  <p className="w-6 text-center">
                                    <span className="w-full text-sm">
                                      {item.quantity}
                                    </span>
                                  </p>
                                  <EditItemQuantityButton
                                    item={item}
                                    type="plus"
                                    optimisticUpdate={updateCartItem}
                                  />
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    <li className="flex-none p-px empty:hidden">
                      <CartUpsell
                        cart={cart}
                        onAdd={(rope) =>
                          addCartItem(rope.variant, rope.product)
                        }
                      />
                    </li>
                  </ul>
                  {zone && !qualifiesFreeShipping ? (
                    <FreeShippingProgress
                      subtotal={shippingBase}
                      currencyCode={currencyCode}
                      threshold={zone.threshold}
                      onContinue={packReachesShipping ? undefined : closeCart}
                    />
                  ) : null}
                  <div className="px-1 py-4 text-sm text-white/70">
                    {packAmount > 0.005 ? (
                      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                        <p>
                          {fill(t.packs.cartSaving, {
                            pct: Math.round((packAmount / listTotal) * 100),
                          })}
                        </p>
                        <p className="text-right font-medium text-orange-500">
                          −{formatMoney(packAmount)}
                        </p>
                      </div>
                    ) : null}
                    {automaticAmount > 0 ? (
                      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                        <p>{automaticTitle ?? t.cart.discountApplied}</p>
                        <p className="text-right font-medium text-orange-500">
                          −{formatMoney(automaticAmount)}
                        </p>
                      </div>
                    ) : null}
                    {appliedCode ? (
                      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                        <p>{t.cart.discountApplied}</p>
                        <p className="text-right font-medium text-orange-500">
                          {appliedCode}
                          {discountAmount > 0
                            ? ` · −${formatMoney(discountAmount)}`
                            : ""}
                        </p>
                      </div>
                    ) : null}
                    <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                      <p>{t.cart.shipping}</p>
                      {qualifiesFreeShipping ? (
                        <p className="text-right font-medium text-orange-500">
                          {t.cart.free}
                        </p>
                      ) : showFreeShipping && zone ? (
                        <p className="text-right">
                          {formatMoney(zone.estimated)}
                          <span className="align-super text-[10px]">*</span>
                        </p>
                      ) : (
                        <p className="text-right">
                          {t.cart.calculatedAtCheckout}
                        </p>
                      )}
                    </div>
                    {!qualifiesFreeShipping && showFreeShipping ? (
                      <p className="mb-3 text-right text-xs text-white/60">
                        {t.cart.estimatedShippingNote}
                      </p>
                    ) : null}
                    <div className="mb-3 flex items-center justify-between pt-1">
                      <p>{t.cart.total}</p>
                      <Price
                        className="text-right text-xl font-semibold tracking-tight text-white"
                        amount={cart.cost.totalAmount.amount}
                        currencyCode={cart.cost.totalAmount.currencyCode}
                      />
                    </div>
                  </div>
                  <form
                    action={redirectToCheckout.bind(null, locale)}
                    // Desactivado (2-ene-2027): el inicio de pago ya lo manda a Meta
                    // la app de Meta de Shopify desde el checkout y salía doble.
                    // docs/meta-pixel.md.
                    // onSubmit={() =>
                    //   trackMeta("InitiateCheckout", {
                    //     num_items: cart.totalQuantity,
                    //     ...metaItems(
                    //       cart.lines.map((line) => ({
                    //         variantId: line.merchandise.id,
                    //         quantity: line.quantity,
                    //         price:
                    //           Number(line.cost.totalAmount.amount) /
                    //           line.quantity,
                    //       })),
                    //       cart.cost.totalAmount.currencyCode,
                    //       Number(cart.cost.totalAmount.amount),
                    //     ),
                    //   })
                    // }
                  >
                    <CheckoutButton />
                  </form>
                </div>
              )}
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
}

function CloseCart({ className }: { className?: string }) {
  return (
    <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-cell text-white">
      <XMarkIcon
        className={clsx(
          "h-5 transition-all ease-in-out hover:scale-110",
          className,
        )}
      />
    </div>
  );
}

function CheckoutButton() {
  const { pending } = useFormStatus();
  const t = useDictionary();

  return (
    <button
      className="block h-13 w-full rounded-full bg-orange-600 text-center text-base font-medium text-white transition-colors hover:bg-orange-500"
      type="submit"
      disabled={pending}
    >
      {pending ? <LoadingDots className="bg-white" /> : t.cart.checkout}
    </button>
  );
}
