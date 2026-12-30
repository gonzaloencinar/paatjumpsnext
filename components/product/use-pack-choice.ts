"use client";

import { useRopes } from "components/cart/ropes-context";
import { useSale } from "components/marketing/sale-context";
import {
  countRopes,
  otherFamily,
  packSaving,
  type Rope,
  type RopeFamily,
} from "lib/packs";
import { salePrice } from "lib/sale";
import type { Product } from "lib/shopify/types";
import { useState } from "react";

type OptionId = "1" | "2" | "3" | "mix";

type PackOption = {
  id: OptionId;
  families: RopeFamily[];
  list: number;
  total: number;
  saving: number;
  percentage: number;
};

export type PackChoice = {
  options: PackOption[];
  selected: PackOption;
  select: (id: OptionId) => void;
  // Combas elegidas, una por hueco del pack.
  slots: Rope[];
  setSlot: (index: number, rope: Rope) => void;
  ropesOf: (family: RopeFamily) => Rope[];
};

// Estado del selector de packs de la ficha. null = el producto no es una comba
// del catálogo de packs (o está agotada): la ficha se queda como siempre.
export function usePackChoice(product: Product): PackChoice | null {
  const ropes = useRopes();
  const sale = useSale();
  const [selectedId, setSelectedId] = useState<OptionId>("1");
  // Colores tocados por el cliente, por opción y hueco.
  const [picked, setPicked] = useState<Record<string, Rope>>({});

  const current = ropes.find((rope) => rope.product.id === product.id);
  if (!current) return null;

  const ropesOf = (family: RopeFamily) =>
    ropes.filter((rope) => rope.family === family);
  const own = ropesOf(current.family);
  const others = ropesOf(otherFamily(current.family));

  const buildOption = (id: OptionId, families: RopeFamily[]): PackOption => {
    const list = families.reduce(
      (sum, family) => sum + (ropesOf(family)[0]?.price ?? 0),
      0,
    );
    const packed = list - packSaving(countRopes(families));
    // Durante una campaña el −X% se suma al pack (los descuentos combinan).
    const total = sale ? salePrice(packed, sale.percentage) : packed;
    const saving = list - total;
    return {
      id,
      families,
      list,
      total,
      saving,
      percentage: Math.round((saving / list) * 100),
    };
  };

  const f = current.family;
  const options = [
    buildOption("1", [f]),
    buildOption("2", [f, f]),
    buildOption("3", [f, f, f]),
    ...(others.length ? [buildOption("mix", [f, otherFamily(f)])] : []),
  ];
  const selected = options.find((o) => o.id === selectedId) ?? options[0]!;

  // Por defecto: la comba de la ficha y, en los demás huecos, colores distintos.
  const rest = own.filter((rope) => rope !== current);
  const slots = selected.families.map((family, i) => {
    const chosen = picked[`${selected.id}-${i}`];
    if (chosen) return chosen;
    if (i === 0) return current;
    if (family !== f) return others[0]!;
    return rest[(i - 1) % rest.length] ?? current;
  });

  return {
    options,
    selected,
    select: setSelectedId,
    slots,
    setSlot: (index, rope) =>
      setPicked((prev) => ({ ...prev, [`${selected.id}-${index}`]: rope })),
    ropesOf,
  };
}
