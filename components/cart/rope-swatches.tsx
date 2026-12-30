"use client";

import clsx from "clsx";
import type { Rope } from "lib/packs";
import Image from "next/image";

// Fila de miniaturas para elegir el color de una comba. Fotos en vez de
// círculos de color: hay tonos que solo se distinguen así (verde bosque /
// verde manzana).
export function RopeSwatches({
  ropes,
  selectedId,
  onSelect,
  label,
  disabled,
}: {
  ropes: Rope[];
  selectedId?: string;
  onSelect: (rope: Rope) => void;
  label: (rope: Rope) => string;
  disabled?: boolean;
}) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {ropes.map((rope) => {
        const active = rope.variant.id === selectedId;
        return (
          <li key={rope.variant.id}>
            <button
              type="button"
              aria-label={label(rope)}
              aria-pressed={selectedId === undefined ? undefined : active}
              title={rope.color}
              disabled={disabled}
              onClick={() => onSelect(rope)}
              className={clsx(
                "block size-11 overflow-hidden rounded-[10px] bg-panel ring-2 transition disabled:cursor-wait disabled:opacity-60",
                active
                  ? "ring-orange-500"
                  : "ring-transparent hover:ring-white/40",
              )}
            >
              <Image
                src={rope.product.featuredImage.url}
                alt=""
                width={44}
                height={44}
                className="size-full object-cover"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
