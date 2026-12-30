// Store locales. Spanish is served at the root (canonical URLs unchanged);
// every other language lives under its own subfolder (/en, /it, /pt…). The
// proxy rewrites "/" → "/es" internally and sends each visitor to their
// language on first visit (see proxy.ts). Localized URL slugs
// (/combas/pvc ↔ /it/corde-per-saltare/pvc) live in ./routes.ts.
//
// Añadir un idioma: aquí, en ./routes.ts (slugs), en ./dictionaries/, en
// tools/i18n/translations.mjs (contenido de Shopify) y su bandera en
// public/flags/<idioma>.svg. TypeScript marca lo que falte.
export const locales = ["es", "en", "it", "pt", "fr", "nl", "de"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

// Fallback for visitors whose language we don't have: it's what the proxy
// serves them and therefore also the hreflang x-default.
export const fallbackLocale: Locale = "en";

// Antes "pj_locale": se renombró al pasar de 2 a 7 idiomas porque el proxy ya
// había fijado "en" a los visitantes italianos, franceses, alemanes…
export const LOCALE_COOKIE = "pj_lang";
export const COUNTRY_COOKIE = "pj_country";

type LocaleInfo = {
  // Name in its own language, as shown in the language switcher.
  name: string;
  // BCP 47 tag for Intl formatters (prices, dates).
  tag: string;
  // Shopify Storefront API `LanguageCode` for @inContext.
  language: string;
  // Locale code published in Shopify (checkout `?locale=`).
  shopify: string;
};

const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  es: { name: "Español", tag: "es-ES", language: "ES", shopify: "es" },
  en: { name: "English", tag: "en-GB", language: "EN", shopify: "en" },
  it: { name: "Italiano", tag: "it-IT", language: "IT", shopify: "it" },
  // En Shopify el portugués solo existe con región (pt-PT / pt-BR).
  pt: { name: "Português", tag: "pt-PT", language: "PT_PT", shopify: "pt-PT" },
  fr: { name: "Français", tag: "fr-FR", language: "FR", shopify: "fr" },
  nl: { name: "Nederlands", tag: "nl-NL", language: "NL", shopify: "nl" },
  de: { name: "Deutsch", tag: "de-DE", language: "DE", shopify: "de" },
};

export function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly (string | undefined)[]).includes(value);
}

export function localeName(locale: Locale): string {
  return LOCALE_INFO[locale].name;
}

export function localeToLanguage(locale: Locale): string {
  return LOCALE_INFO[locale].language;
}

export function localeTag(locale: Locale): string {
  return LOCALE_INFO[locale].tag;
}

export function shopifyLocale(locale: Locale): string {
  return LOCALE_INFO[locale].shopify;
}

// Subfolder of each language: "" for Spanish, "/it" for Italian…
export function localePrefix(locale: Locale): string {
  return locale === defaultLocale ? "" : `/${locale}`;
}

// Language of a public pathname, from its subfolder (none → Spanish).
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return isLocale(first) ? first : defaultLocale;
}

// Prefixes internal hrefs with the locale's subfolder. Spanish keeps the
// canonical unprefixed URLs. External/anchor/query-only hrefs pass through.
export function localeHref(locale: Locale, href: string): string {
  const prefix = localePrefix(locale);
  if (!prefix || !href.startsWith("/")) return href;
  if (href === prefix || href.startsWith(`${prefix}/`)) return href;
  return href === "/" ? prefix : `${prefix}${href}`;
}
