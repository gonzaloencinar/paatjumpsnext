"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { RopeSwatches } from "components/cart/rope-swatches";
import { useDictionary } from "components/i18n/locale-context";
import { fill } from "lib/i18n/dictionaries";
import type { Rope, RopeFamily } from "lib/packs";
import Image from "next/image";
import { useId, useState } from "react";

// "Tu pack": lista con las combas elegidas. La paleta de colores se abre dentro
// de la comba que se está cambiando, para no confundir lo elegido con las
// opciones.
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
  const id = useId();
  // La primera ya es la comba de la ficha: se empieza eligiendo la segunda.
  const [open, setOpen] = useState<number | null>(1);
  const [reviewed, setReviewed] = useState<number[]>([0]);

  const pick = (index: number, rope: Rope) => {
    setSlot(index, rope);
    const done = [...reviewed, index];
    setReviewed(done);
    // Pasa a la siguiente sin elegir; si no queda ninguna, cierra la paleta.
    const next = slots.findIndex((_, i) => !done.includes(i));
    setOpen(next === -1 ? null : next);
  };

  return (
    <div className="border-t border-white/10 p-3 sm:p-4">
      <p className="mb-3 text-sm font-medium">{t.packs.yourPack}</p>
      <ul className="flex flex-col gap-2">
        {slots.map((rope, i) => {
          const isOpen = i === open;
          return (
            <li key={i} className="overflow-hidden rounded-[16px] bg-white/5">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center gap-3 p-2 pr-3 text-left transition-colors hover:bg-white/5"
              >
                <span className="relative size-20 flex-none overflow-hidden rounded-[12px] bg-panel">
                  <Image
                    src={rope.product.featuredImage.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-white/70">
                    {fill(t.packs.ropeNumber, { n: i + 1 })} ·{" "}
                    {t.packs.slot[rope.family]}
                  </span>
                  <span className="block leading-tight font-semibold">
                    {rope.color}
                  </span>
                </span>
                <span className="flex flex-none items-center gap-1 text-sm text-white/80">
                  {isOpen ? t.packs.closeColors : t.packs.changeColor}
                  <ChevronDownIcon
                    aria-hidden
                    className={clsx(
                      "size-4 transition-transform",
                      isOpen && "rotate-180",
                    )}
                  />
                </span>
              </button>
              {isOpen ? (
                <div id={`${id}-${i}`} className="px-3 pt-2 pb-3">
                  <p className="mb-2 text-sm text-white/70">
                    {fill(t.packs.colorOf, { n: i + 1 })}
                  </p>
                  <RopeSwatches
                    className="grid-cols-4 sm:grid-cols-5"
                    ropes={ropesOf(rope.family)}
                    selectedId={rope.variant.id}
                    onSelect={(next) => pick(i, next)}
                    label={(r) =>
                      fill(t.packs.chooseColor, { title: r.product.title })
                    }
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
