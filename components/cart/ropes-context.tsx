"use client";

import type { Rope } from "lib/packs";
import { createContext, useContext, type ReactNode } from "react";

// Catálogo ligero de combas para los packs (ver lib/ropes.ts).
const RopesContext = createContext<Rope[]>([]);

export function RopesProvider({
  ropes,
  children,
}: {
  ropes: Rope[];
  children: ReactNode;
}) {
  return (
    <RopesContext.Provider value={ropes}>{children}</RopesContext.Provider>
  );
}

export function useRopes(): Rope[] {
  return useContext(RopesContext);
}
