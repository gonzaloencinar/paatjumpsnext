"use client";

import { CheckIcon } from "@heroicons/react/24/outline";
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
  className,
}: {
  ropes: Rope[];
  selectedId?: string;
  onSelect: (rope: Rope) => void;
  label: (rope: Rope) => string;
  disabled?: boolean;
  // Columnas de la rejilla.
  className: string;
}) {
  return (
    <ul className={clsx("grid gap-2", className)}>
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
                "relative block aspect-square w-full overflow-hidden rounded-[14px] bg-panel ring-2 transition disabled:cursor-wait disabled:opacity-60",
                active
                  ? "ring-orange-500"
                  : "ring-transparent hover:ring-white/40",
              )}
            >
              <Image
                src={rope.product.featuredImage.url}
                alt=""
                fill
                sizes="(min-width: 640px) 110px, 22vw"
                className="object-cover"
              />
              {active ? (
                <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-orange-600">
                  <CheckIcon aria-hidden className="size-3" strokeWidth={3} />
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
