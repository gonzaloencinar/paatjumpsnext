"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Sale } from "lib/sale";

// Campaña activa (Black Friday / Cyber Monday) calculada en el layout en cada
// petición. null = sin campaña. Ver lib/sale.ts.
const SaleContext = createContext<Sale | null>(null);

export function SaleProvider({
  sale,
  children,
}: {
  sale: Sale | null;
  children: ReactNode;
}) {
  return <SaleContext.Provider value={sale}>{children}</SaleContext.Provider>;
}

export function useSale(): Sale | null {
  return useContext(SaleContext);
}

// Chip "−20%" para las fichas de producto; no pinta nada sin campaña.
export function SaleBadge({ className }: { className?: string }) {
  const sale = useSale();
  if (!sale) return null;
  return (
    <span
      className={
        "pointer-events-none absolute top-3 left-3 z-10 rounded-full px-2.5 py-1 text-xs font-black tracking-wide text-white uppercase shadow-lg " +
        (sale.skin === "cyber-monday"
          ? "bg-gradient-to-r from-fuchsia-600 to-cyan-500"
          : "bg-orange-600") +
        (className ? ` ${className}` : "")
      }
    >
      −{sale.percentage}%
    </span>
  );
}
