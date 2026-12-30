"use client";

import { LOCALE_COOKIE, isLocale, type Locale } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";
import { useEffect, useState } from "react";

// Root-level boundary renders outside the store's LocaleProvider, so the
// locale comes from the middleware cookie (client-side) instead of context.
function useCookieLocale(): Locale {
  const [locale, setLocale] = useState<Locale>("es");
  useEffect(() => {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${LOCALE_COOKIE}=(\\w+)`),
    );
    const value = match?.[1];
    if (isLocale(value)) setLocale(value);
  }, []);
  return locale;
}

export default function Error({ reset }: { reset: () => void }) {
  const t = getDictionary(useCookieLocale());

  return (
    <div className="mx-2.5 mt-28 mb-12 flex max-w-xl flex-col rounded-[24px] bg-panel p-8 sm:mx-auto md:p-12">
      <h2 className="text-3xl font-semibold tracking-[-0.045em]">
        {t.error.title}
      </h2>
      <p className="my-2">{t.error.message}</p>
      <button
        className="mx-auto mt-4 flex w-full items-center justify-center rounded-full bg-orange-600 p-4 font-medium text-white transition-colors hover:bg-orange-500"
        onClick={() => reset()}
      >
        {t.error.retry}
      </button>
    </div>
  );
}
