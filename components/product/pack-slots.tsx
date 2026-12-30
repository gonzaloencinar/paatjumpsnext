"use client";

import clsx from "clsx";
import { RopeSwatches } from "components/cart/rope-swatches";
import { useDictionary } from "components/i18n/locale-context";
import { fill } from "lib/i18n/dictionaries";
import type { Rope, RopeFamily } from "lib/packs";
import Image from "next/image";
import { useState } from "react";

// Combas del pack en grande; debajo, una sola rejilla de colores para la que se
// está eligiendo. Al elegir salta a la siguiente.
export function PackSlots({
  slots,
  setSlot,
  ropesOf,
}: {
  slots: Rope[];
  setSlot: (index: number, rope: Rope) => void;
  ropesOf: (family: RopeFamily) => Rope[];
}) {
  const t = useDictionary();
  // La primera ya es la comba de la ficha: se empieza por la segunda.
  const [active, setActive] = useState(1);
  const current = slots[active]!;

  return (
    <div className="border-t border-white/10 p-3 sm:p-4">
      <p className="mb-3 text-sm text-white/70">{t.packs.chooseColors}</p>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {slots.map((rope, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className="min-w-0 text-left"
          >
            <span
              className={clsx(
                "relative block aspect-square overflow-hidden rounded-[14px] bg-panel ring-2 transition",
                i === active
                  ? "ring-orange-500"
                  : "ring-transparent hover:ring-white/40",
              )}
            >
              <Image
                src={rope.product.featuredImage.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 180px, 30vw"
                className="object-cover"
              />
              <span className="absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full bg-black/70 text-xs font-medium">
                {i + 1}
              </span>
            </span>
            <span className="mt-1.5 block text-xs text-white/70">
              {t.packs.slot[rope.family]}
            </span>
            <span className="block text-sm leading-tight font-medium">
              {rope.color}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-5 mb-2 text-sm font-medium">
        {fill(t.packs.colorOf, { n: active + 1 })}
      </p>
      <RopeSwatches
        className="grid-cols-4 sm:grid-cols-5"
        ropes={ropesOf(current.family)}
        selectedId={current.variant.id}
        onSelect={(rope) => {
          setSlot(active, rope);
          if (active < slots.length - 1) setActive(active + 1);
        }}
        label={(rope) =>
          fill(t.packs.chooseColor, { title: rope.product.title })
        }
      />
    </div>
  );
}
