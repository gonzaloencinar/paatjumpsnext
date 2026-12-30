import { SaleHeroBadge } from "components/marketing/sale-bar";
import { PillArrow, pillClass, PillLabel } from "components/pill";
import { defaultLocale, type Locale } from "lib/i18n/config";
import { browsePath } from "lib/i18n/routes";
import { getDictionary, type Dictionary } from "lib/i18n/dictionaries";
import Link from "next/link";

/**
 * Home hero. Personal-brand led: Paat is the protagonist.
 *
 * ASSETS (in /public/hero/):
 *  - paat.webp       Cutout of Paat with NO background (transparent WebP),
 *                    shot vertically so she can bleed off the bottom edge.
 *
 * If you add a background video later (loop.mp4/loop.webm + poster.jpg in
 * /public/hero/), render it as an absolutely-positioned `-z-20` layer with
 * `autoPlay muted loop playsInline` and low opacity so text stays legible.
 * Only reference files that actually exist — a <video>/poster pointing at
 * missing assets fires 404 requests on every page view.
 */

export function Hero({ locale = defaultLocale }: { locale?: Locale }) {
  const t = getDictionary(locale);

  return (
    <section className="glow-hero grain relative isolate mx-1.5 mt-1.5 flex min-h-[calc(100svh-64px)] flex-col overflow-hidden rounded-[20px] md:mx-2.5 md:mt-2.5 md:min-h-[clamp(620px,calc(100svh-84px),980px)] md:rounded-[24px]">
      {/* ── Paat (mobile only) — stands on the marquee just below so her legs aren't cut ── */}
      <div className="relative z-10 flex justify-center pt-20 md:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero/paat.webp"
          alt={t.hero.paatAlt}
          fetchPriority="high"
          className="h-[42vh] w-auto object-contain"
        />
      </div>

      {/* On mobile the copy drops below the marquee (order-last); desktop keeps it centered. */}
      <div className="relative z-10 order-last mx-auto flex w-full max-w-(--breakpoint-2xl) flex-1 items-center px-5 pt-10 pb-8 md:order-none md:px-12 md:pt-24 md:pb-10">
        <div className="flex max-w-2xl flex-col items-start text-left md:w-1/2">
          <SaleHeroBadge />
          <h1 className="display-1 text-white">
            {/* El espacio antes del <br /> evita que el texto plano (lo que
                lee Google) junte las dos líneas: «combas​son iguales». */}
            {t.hero.titleLine1} <br />
            <span className="text-orange-500">{t.hero.titleLine2}</span>
          </h1>

          <p className="mt-6 max-w-[440px] text-[17px] leading-[1.55] text-pretty text-white/80">
            {t.hero.paragraph}
          </p>

          <Link
            href={browsePath(locale)}
            prefetch={true}
            className={pillClass("brand", "mt-8 h-14 pr-1.5 pl-7 text-base")}
          >
            <PillLabel>{t.hero.cta}</PillLabel>
            <PillArrow className="size-11" />
          </Link>

          {/* Stats / social proof — dt is the label, dd the value; visual order flipped with flex-col-reverse */}
          <dl className="mt-10 grid w-full max-w-[440px] grid-cols-3 gap-1.5">
            {t.hero.stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col-reverse rounded-[16px] bg-white/[0.07] px-4 py-3"
              >
                <dt className="text-[13px] text-white/70">{s.label}</dt>
                <dd className="text-2xl font-semibold tracking-[-0.045em] text-white tabular-nums">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Paat (cutout, pinned to the bottom — legs bleed under the marquee) ── */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-full md:block">
        <div className="mx-auto flex h-full w-full max-w-(--breakpoint-2xl) items-end justify-end px-4">
          <div className="relative h-[88%] w-1/2 max-w-3xl">
            {/* Plain <img> so a missing asset degrades silently instead of erroring */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero/paat.webp"
              alt={t.hero.paatAlt}
              className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto object-contain object-bottom"
            />
          </div>
        </div>
      </div>

      {/* ── Scrolling marquee strip ──────────────────────────────────── */}
      <div className="relative z-10 mx-2 rounded-full bg-black/55 backdrop-blur-md md:mb-2">
        <div className="fade-x flex overflow-hidden">
          <div className="motion-safe:animate-[heroMarquee_30s_linear_infinite] flex shrink-0 items-center gap-10 py-3.5 pr-10 whitespace-nowrap">
            {Array.from({ length: 2 }).map((_, i) => (
              <MarqueeRow
                key={i}
                items={t.hero.marquee}
                aria-hidden={i === 1}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MarqueeRow({
  items,
  ...props
}: {
  items: Dictionary["hero"]["marquee"];
  "aria-hidden"?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-10" {...props}>
      {items.map((item) => (
        <span
          key={item}
          className="flex items-center gap-10 text-sm font-medium text-white/85"
        >
          {item}
          <span className="h-1 w-1 rounded-full bg-orange-500" />
        </span>
      ))}
    </div>
  );
}
