"use client";

import { useLocale } from "components/i18n/locale-context";
import { useEffect } from "react";

// Avisa a los flujos de email de que alguien identificado está navegando
// (/api/track). El layout lo monta sin producto y la ficha con el suyo. Una vez
// por sesión y producto; a quien no conocemos (sin cookie pj_contact, que el
// layout publica como data-known) no se le sigue.
export function VisitTracker({ handle = null }: { handle?: string | null }) {
  const locale = useLocale();
  useEffect(() => {
    try {
      if (!document.documentElement.dataset.known) return;
      // Viene de un email a dejar su opinión, no a comprar.
      if (window.location.pathname.endsWith("/resenas")) return;
      const key = `pj_seen:${locale}:${handle ?? ""}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, handle }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Medir nunca debe romper la tienda.
    }
  }, [locale, handle]);
  return null;
}
