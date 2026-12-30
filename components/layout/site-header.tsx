"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Cabecera fija: barra de campaña/envío + navbar flotante. El navbar no ocupa
 * alto (flota sobre el primer panel), y el alto real de la barra —que cambia al
 * cerrarla o en móvil— se publica en --bar-h para lo que se pega debajo
 * (ver --header-h en globals.css).
 */
export function SiteHeader({
  bar,
  children,
}: {
  bar: ReactNode;
  children: ReactNode;
}) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--bar-h", `${el.offsetHeight}px`),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div ref={barRef}>
        <Slot>{bar}</Slot>
      </div>
      <div className="relative h-0">
        <div className="pointer-events-none absolute inset-x-0 top-5 flex justify-center px-5">
          <Slot>{children}</Slot>
        </div>
      </div>
    </header>
  );
}

/**
 * No es redundante: `children` llega del servidor en streaming (el Navbar es
 * async) y puede suspender al reconciliarse. Si cuelga directamente de un nodo
 * del DOM, React repite ese nodo con el cursor de hidratación ya avanzado y
 * lanza un hydration mismatch intermitente. Un componente sí se repite bien.
 */
function Slot({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
