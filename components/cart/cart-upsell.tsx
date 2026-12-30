"use client";

import clsx from "clsx";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import { fill } from "lib/i18n/dictionaries";
import { formatEuros } from "lib/i18n/money";
import {
  cartRopeCounts,
  nextRopeOffer,
  ROPE_FAMILIES,
  type Rope,
  type RopeFamily,
} from "lib/packs";
import type { Cart } from "lib/shopify/types";
import { useActionState, useState, useTransition } from "react";
import { addItems } from "./actions";
import { RopeSwatches } from "./rope-swatches";
import { useRopes } from "./ropes-context";
import { useShippingZone } from "./shipping-context";

// Por debajo de esto la "oferta" no lo es: no molestamos.
const MIN_PERCENTAGE = 10;

// "Llévate otra comba por X": la siguiente comba con el precio de pack que le
// tocaría, de la misma familia o de la otra (cross-selling). Un toque en el
// color la añade.
export function CartUpsell({
  cart,
  onAdd,
}: {
  cart: Cart;
  onAdd: (rope: Rope) => void;
}) {
  const locale = useLocale();
  const t = useDictionary();
  const zone = useShippingZone();
  const ropes = useRopes();
  const [message, addRope] = useActionState(addItems, null);
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<RopeFamily | null>(null);

  const counts = cartRopeCounts(cart.lines);
  if (counts.segmentada + counts.pvc === 0) return null;

  const total = Number(cart.cost.totalAmount.amount);
  const subtotal = Number(cart.cost.subtotalAmount.amount);
  // Códigos o campañas sobre el pedido: también rebajan la comba nueva.
  const orderFactor = subtotal > 0 ? Math.min(total / subtotal, 1) : 1;

  const offers = ROPE_FAMILIES.flatMap((family) => {
    const familyRopes = ropes.filter((rope) => rope.family === family);
    const unitPrice = familyRopes[0]?.price;
    if (!unitPrice) return [];
    const offer = nextRopeOffer(counts, family, unitPrice);
    if (offer.percentage < MIN_PERCENTAGE) return [];
    return [
      {
        family,
        ropes: familyRopes,
        unitPrice,
        percentage: offer.percentage,
        price: offer.price * orderFactor,
      },
    ];
  });
  if (!offers.length) return null;

  // Primero, la familia que más hay en el carrito.
  const preferred: RopeFamily =
    counts.segmentada >= counts.pvc ? "segmentada" : "pvc";
  const active =
    offers.find((o) => o.family === tab) ??
    offers.find((o) => o.family === preferred) ??
    offers[0]!;

  const unlocksShipping =
    zone !== null &&
    total < zone.threshold &&
    total + active.price >= zone.threshold;
  const net = unlocksShipping ? active.price - zone.estimated : 0;

  const add = (rope: Rope) =>
    startTransition(() => {
      onAdd(rope);
      addRope([rope.variant.id]);
    });

  return (
    <section className="rounded-[18px] bg-cell p-4 ring-1 ring-orange-500/60">
      <p className="leading-tight font-semibold">
        {fill(unlocksShipping ? t.packs.cartTitleShipping : t.packs.cartTitle, {
          price: formatEuros(locale, active.price),
        })}
      </p>
      <p className="mt-1 text-sm text-white/70">
        {fill(t.packs.cartInstead, {
          price: formatEuros(locale, active.unitPrice * orderFactor),
          pct: active.percentage,
        })}
      </p>
      {net > 0 ? (
        <p className="mt-1 text-sm text-orange-400">
          {fill(t.packs.cartNet, { amount: formatEuros(locale, net) })}
        </p>
      ) : null}

      {offers.length > 1 ? (
        <div className="mt-3 flex gap-1 rounded-full bg-black/30 p-1">
          {offers.map((offer) => (
            <button
              key={offer.family}
              type="button"
              aria-pressed={offer === active}
              onClick={() => setTab(offer.family)}
              className={clsx(
                "flex-1 rounded-full px-2 py-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                offer === active
                  ? "bg-white text-neutral-950"
                  : "text-white hover:bg-white/10",
              )}
            >
              {t.packs.families[offer.family]} +
              {formatEuros(locale, offer.price)}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-3">
        <RopeSwatches
          className="grid-cols-4"
          ropes={active.ropes}
          onSelect={add}
          disabled={isPending}
          label={(rope) =>
            fill(t.cart.addToCartNamed, { title: rope.product.title })
          }
        />
      </div>
      <p aria-live="polite" role="status" className="text-sm text-orange-400">
        {message ? t.packs.error : null}
      </p>
    </section>
  );
}
