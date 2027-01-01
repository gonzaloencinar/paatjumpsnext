"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import {
  LOCALE_COOKIE,
  localeName,
  locales,
  type Locale,
} from "lib/i18n/config";
import { translatePath } from "lib/i18n/routes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// 180 days, matching the cookie the proxy sets on first visit.
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180;

function Flag({ locale }: { locale: Locale }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${locale}.svg`}
      alt=""
      width={21}
      height={14}
      className="h-3.5 w-[21px] shrink-0 rounded-[2px] ring-1 ring-white/15"
    />
  );
}

/**
 * One link per language (flag + name in its own language) to this same page.
 * They are real links, always in the HTML, so crawlers can walk from any page to
 * its translations. Clicking persists the choice in the locale cookie *before*
 * navigating: the proxy resolves the visitor's locale from that cookie ahead of
 * the URL, so without it going back to Spanish would bounce (see proxy.ts).
 */
function LanguageLinks({
  onSelect,
  className,
}: {
  onSelect?: () => void;
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();

  const select = (target: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${target};path=/;max-age=${COOKIE_MAX_AGE};samesite=lax`;
    onSelect?.();
  };

  return (
    <ul className={className}>
      {locales.map((loc) => (
        <li key={loc}>
          <Link
            href={translatePath(locale, loc, pathname)}
            prefetch={false}
            hrefLang={loc}
            lang={loc}
            aria-current={loc === locale ? "true" : undefined}
            onClick={() => select(loc)}
            className={clsx(
              "flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm text-white transition-colors hover:bg-cell hover:text-orange-400",
              loc === locale ? "bg-cell font-semibold" : "font-medium",
            )}
          >
            <Flag locale={loc} />
            {localeName(loc)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Navbar dropdown: current flag + chevron, opens the list of languages. */
export default function LanguageSwitcher() {
  const locale = useLocale();
  const t = useDictionary();
  const ref = useRef<HTMLDetailsElement>(null);

  // <details> opens and closes by itself (even without JS); this only adds
  // closing on outside click, on focus leaving and on Escape.
  useEffect(() => {
    const closeOutside = (event: Event) => {
      const el = ref.current;
      if (el?.open && !el.contains(event.target as Node)) el.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const el = ref.current;
      if (event.key !== "Escape" || !el?.open) return;
      el.open = false;
      el.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details ref={ref} className="group/lang relative">
      <summary
        aria-label={`${t.nav.language}: ${localeName(locale)}`}
        className="flex h-[42px] cursor-pointer list-none items-center gap-1.5 rounded-full px-3 max-[359px]:px-2 md:h-[38px] text-white transition-colors group-open/lang:bg-white/10 hover:bg-white/10 [&::-webkit-details-marker]:hidden"
      >
        <Flag locale={locale} />
        <ChevronDownIcon className="h-3 w-3 max-[359px]:hidden stroke-2 transition-transform duration-200 group-open/lang:rotate-180" />
      </summary>
      <LanguageLinks
        onSelect={() => {
          if (ref.current) ref.current.open = false;
        }}
        className="absolute top-full right-0 z-50 mt-5 grid min-w-44 gap-0.5 rounded-[20px] bg-panel p-2 shadow-2xl ring-6 shadow-black/60 ring-[#292524]"
      />
    </details>
  );
}
