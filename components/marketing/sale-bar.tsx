"use client";

import { useDictionary, useLocale } from "components/i18n/locale-context";
import { useSale } from "components/marketing/sale-context";
import { fill } from "lib/i18n/dictionaries";
import { browsePath } from "lib/i18n/routes";
import type { Sale } from "lib/sale";
import Link from "next/link";
import { useEffect, useState } from "react";

// Barra sticky de campaña (Black Friday / Cyber Monday, lib/sale.ts). Durante
// la campaña sustituye a la de captación y a la de envío gratis: el mensaje
// que importa es el −20%. Cuenta atrás hasta el fin de la skin actual.

function useCountdown(endsAt: number) {
  // null en SSR y en el primer render del cliente → sin hydration mismatch.
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(endsAt - Date.now(), 0));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);
  return left;
}

function formatLeft(ms: number) {
  const total = Math.floor(ms / 1000);
  const days = Math.floor(total / 86400);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hms = `${pad(Math.floor((total % 86400) / 3600))}:${pad(
    Math.floor((total % 3600) / 60),
  )}:${pad(total % 60)}`;
  return days > 0 ? `${days}d ${hms}` : hms;
}

export function SaleBar({ sale }: { sale: Sale }) {
  const t = useDictionary();
  const locale = useLocale();
  const left = useCountdown(sale.endsAt);
  const cyber = sale.skin === "cyber-monday";

  return (
    <aside
      aria-label={t.sale.ariaLabel}
      className={
        "sticky top-0 z-50 border-b text-white " +
        (cyber
          ? "border-cyan-400/40 bg-gradient-to-r from-fuchsia-700 via-violet-700 to-cyan-600"
          : "border-orange-600/50 bg-black")
      }
    >
      <div className="mx-auto flex max-w-(--breakpoint-2xl) flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-sm">
        <span
          className={
            "font-black tracking-tight uppercase italic " +
            (cyber
              ? "font-mono text-cyan-200 not-italic drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
              : "bg-gradient-to-r from-orange-500 to-amber-300 bg-clip-text pr-[0.2em] text-transparent")
          }
        >
          {t.sale[sale.skin]}
        </span>
        <span className="font-semibold">
          {fill(t.sale.offer, { pct: sale.percentage })}
        </span>
        <span className="flex items-center gap-2 text-white/80">
          {cyber ? (
            <span className="font-semibold text-white">{t.sale.lastDay} ·</span>
          ) : null}
          {t.sale.endsIn}
          <span
            suppressHydrationWarning
            className={
              "min-w-[7.5rem] rounded px-2 py-0.5 text-center font-mono font-bold text-white tabular-nums " +
              (cyber ? "bg-black/30" : "bg-orange-600")
            }
          >
            {left === null ? "··:··:··" : formatLeft(left)}
          </span>
        </span>
        <Link
          href={browsePath(locale)}
          prefetch={true}
          className="hidden font-semibold underline-offset-4 hover:text-orange-400 sm:inline"
        >
          {t.sale.cta} →
        </Link>
      </div>
    </aside>
  );
}

// Bloque destacado del hero de la home durante la campaña.
export function SaleHeroBadge() {
  const t = useDictionary();
  const sale = useSale();
  if (!sale) return null;
  const cyber = sale.skin === "cyber-monday";
  return (
    <div className="mb-6 flex flex-col items-start gap-1">
      <p
        className={
          "text-5xl leading-none font-black tracking-tighter uppercase sm:text-6xl lg:text-7xl " +
          (cyber
            ? "bg-gradient-to-r from-fuchsia-500 via-violet-400 to-cyan-300 bg-clip-text font-mono text-transparent"
            : "bg-gradient-to-r from-orange-500 via-orange-400 to-amber-300 bg-clip-text pr-[0.15em] text-transparent italic")
        }
      >
        {t.sale[sale.skin]}
      </p>
      <p className="text-2xl font-bold text-white sm:text-3xl">
        {fill(t.sale.offer, { pct: sale.percentage })}
      </p>
      <p className="text-sm text-white/60">{t.sale.heroNote}</p>
    </div>
  );
}
