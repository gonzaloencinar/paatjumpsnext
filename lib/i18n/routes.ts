import {
  fallbackLocale,
  locales,
  localeFromPath,
  localePrefix,
  type Locale,
} from "./config";

/**
 * Localized URL scheme: public URLs are fully translated per language, while the
 * internal App Router routes (/search, /search/<handle>, /product/<handle>) stay
 * unchanged. The proxy (see proxy.ts) rewrites public → internal, so page code
 * keeps receiving the canonical Shopify handle.
 *
 *   Browse hub   ES /combas              IT /it/corde-per-saltare
 *   Category     ES /combas/segmentada   IT /it/corde-per-saltare/beaded
 *   Product      ES /productos/<handle>  IT /it/prodotti/<slug italiano>
 *
 * Spanish is served at the root; the rest under their own subfolder. Slugs are
 * ASCII-only and use the term people search for in each market (volumes in
 * docs/seo-internacional.md). Changing one breaks indexed URLs: add a redirect.
 */

// Canonical Shopify collection handles (the store's real, Spanish handles).
export const COL_PVC = "combas-pvc";
export const COL_BEADED = "combas-segmentadas";

// Localized first-segment vocabulary.
const BROWSE_ROOT: Record<Locale, string> = {
  es: "combas",
  en: "jump-ropes",
  it: "corde-per-saltare",
  pt: "cordas-de-saltar",
  fr: "cordes-a-sauter",
  nl: "springtouwen",
  de: "springseile",
};
const PRODUCTS_ROOT: Record<Locale, string> = {
  es: "productos",
  en: "products",
  it: "prodotti",
  pt: "produtos",
  fr: "produits",
  nl: "producten",
  de: "produkte",
};
// Returns policy page (internal route /returns).
const RETURNS_SLUG: Record<Locale, string> = {
  es: "politica-de-devoluciones",
  en: "returns-policy",
  it: "politica-di-reso",
  pt: "politica-de-devolucoes",
  fr: "politique-de-retour",
  nl: "retourbeleid",
  de: "rueckgaberichtlinie",
};
// Privacy policy page (internal route /privacy).
const PRIVACY_SLUG: Record<Locale, string> = {
  es: "politica-de-privacidad",
  en: "privacy-policy",
  it: "informativa-sulla-privacy",
  pt: "politica-de-privacidade",
  fr: "politique-de-confidentialite",
  nl: "privacybeleid",
  de: "datenschutzerklaerung",
};

// Category subslug per locale, keyed by canonical collection handle.
const CATEGORY_SUBSLUG: Record<string, Record<Locale, string>> = {
  [COL_PVC]: {
    es: "pvc",
    en: "pvc",
    it: "pvc",
    pt: "pvc",
    fr: "pvc",
    nl: "pvc",
    de: "pvc",
  },
  [COL_BEADED]: {
    es: "segmentada",
    en: "beaded",
    it: "beaded",
    pt: "segmentadas",
    fr: "perlees",
    nl: "beaded",
    de: "beaded",
  },
};

// Product slugs = family + color. The Spanish slug is the Shopify handle itself
// (comba-pvc-negra), so only the other languages need a table. A product in a
// color missing here falls back to its handle (functional, just not
// translated) — keep in sync with tools/shopify-create when adding products.
type Translated = Exclude<Locale, "es">;

const FAMILY_SLUG: Record<string, Record<Translated, string>> = {
  "comba-pvc": {
    en: "pvc-jump-rope",
    it: "corda-per-saltare-pvc",
    pt: "corda-de-saltar-pvc",
    fr: "corde-a-sauter-pvc",
    nl: "pvc-springtouw",
    de: "pvc-springseil",
  },
  "comba-segmentada": {
    en: "beaded-jump-rope",
    it: "corda-per-saltare-beaded",
    pt: "corda-de-saltar-segmentada",
    fr: "corde-a-sauter-perlee",
    nl: "beaded-springtouw",
    de: "beaded-springseil",
  },
};

const COLOR_SLUG: Record<string, Record<Translated, string>> = {
  negra: {
    en: "black",
    it: "nera",
    pt: "preta",
    fr: "noire",
    nl: "zwart",
    de: "schwarz",
  },
  naranja: {
    en: "orange",
    it: "arancione",
    pt: "laranja",
    fr: "orange",
    nl: "oranje",
    de: "orange",
  },
  rosa: {
    en: "pink",
    it: "rosa",
    pt: "rosa",
    fr: "rose",
    nl: "roze",
    de: "rosa",
  },
  verde: {
    en: "green",
    it: "verde",
    pt: "verde",
    fr: "verte",
    nl: "groen",
    de: "gruen",
  },
  "verde-manzana": {
    en: "apple-green",
    it: "verde-mela",
    pt: "verde-maca",
    fr: "vert-pomme",
    nl: "appelgroen",
    de: "apfelgruen",
  },
  "verde-bosque": {
    en: "forest-green",
    it: "verde-bosco",
    pt: "verde-floresta",
    fr: "vert-foret",
    nl: "bosgroen",
    de: "waldgruen",
  },
  "azul-cobalto": {
    en: "cobalt-blue",
    it: "blu-cobalto",
    pt: "azul-cobalto",
    fr: "bleu-cobalt",
    nl: "kobaltblauw",
    de: "kobaltblau",
  },
  magenta: {
    en: "magenta",
    it: "magenta",
    pt: "magenta",
    fr: "magenta",
    nl: "magenta",
    de: "magenta",
  },
  violeta: {
    en: "violet",
    it: "viola",
    pt: "violeta",
    fr: "violette",
    nl: "paars",
    de: "violett",
  },
  "naranja-y-negra": {
    en: "orange-black",
    it: "arancione-nera",
    pt: "laranja-preta",
    fr: "orange-noire",
    nl: "oranje-zwart",
    de: "orange-schwarz",
  },
  "magenta-y-negra": {
    en: "magenta-black",
    it: "magenta-nera",
    pt: "magenta-preta",
    fr: "magenta-noire",
    nl: "magenta-zwart",
    de: "magenta-schwarz",
  },
  "lima-y-negra": {
    en: "lime-black",
    it: "lime-nera",
    pt: "lima-preta",
    fr: "lime-noire",
    nl: "limoengroen-zwart",
    de: "limette-schwarz",
  },
};

function productSlug(locale: Locale, handle: string): string {
  if (locale === "es") return handle;
  for (const [family, slugs] of Object.entries(FAMILY_SLUG)) {
    if (!handle.startsWith(`${family}-`)) continue;
    const color = COLOR_SLUG[handle.slice(family.length + 1)];
    if (color) return `${slugs[locale]}-${color[locale]}`;
  }
  return handle;
}

// Reverse lookups, built once at module load.
const byLocale = (entries: (locale: Locale) => [string, string][]) =>
  Object.fromEntries(
    locales.map((locale) => [locale, Object.fromEntries(entries(locale))]),
  ) as Record<Locale, Record<string, string>>;

const SUBSLUG_TO_HANDLE = byLocale((locale) =>
  Object.entries(CATEGORY_SUBSLUG).map(([handle, slugs]) => [
    slugs[locale],
    handle,
  ]),
);
const SLUG_TO_HANDLE = byLocale((locale) =>
  Object.keys(FAMILY_SLUG).flatMap((family) =>
    Object.keys(COLOR_SLUG).map((color): [string, string] => {
      const handle = `${family}-${color}`;
      return [productSlug(locale, handle), handle];
    }),
  ),
);

// rel is "" (home) or a path starting with "/".
function withPrefix(locale: Locale, rel: string): string {
  return `${localePrefix(locale)}${rel}` || "/";
}

// Public pathname → locale-relative path ("" for home).
export function stripLocale(locale: Locale, pathname: string): string {
  const prefix = localePrefix(locale);
  const rel =
    prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))
      ? pathname.slice(prefix.length)
      : pathname;
  return rel === "/" ? "" : rel;
}

// ── Outbound link builders (full public path, incl. subfolder) ───────────────

export function homePath(locale: Locale): string {
  return withPrefix(locale, "");
}

export function browsePath(locale: Locale): string {
  return withPrefix(locale, `/${BROWSE_ROOT[locale]}`);
}

export function categoryPath(locale: Locale, handle: string): string {
  const sub = CATEGORY_SUBSLUG[handle]?.[locale] ?? handle;
  return withPrefix(locale, `/${BROWSE_ROOT[locale]}/${sub}`);
}

export function productPath(locale: Locale, handle: string): string {
  return withPrefix(
    locale,
    `/${PRODUCTS_ROOT[locale]}/${productSlug(locale, handle)}`,
  );
}

export function returnsPath(locale: Locale): string {
  return withPrefix(locale, `/${RETURNS_SLUG[locale]}`);
}

export function privacyPath(locale: Locale): string {
  return withPrefix(locale, `/${PRIVACY_SLUG[locale]}`);
}

export function pagePath(locale: Locale, handle: string): string {
  return withPrefix(locale, `/${handle}`);
}

/**
 * hreflang alternates for a page that exists in every language: one entry per
 * locale (self included, as Google requires) plus x-default, which points at the
 * version served to visitors whose language we don't have.
 */
export function languageAlternates(
  path: (locale: Locale) => string,
): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, path(locale)])),
    "x-default": path(fallbackLocale),
  };
}

// ── Proxy (middleware) helpers ───────────────────────────────────────────────

/**
 * Locale-relative PUBLIC path → locale-relative INTERNAL route path.
 * "" for home; "/search", "/search/<handle>", "/product/<handle>" for browse,
 * category and product; the path unchanged for static pages and anything else.
 */
export function publicToInternal(locale: Locale, publicRel: string): string {
  const segments = publicRel.split("/").filter(Boolean);
  const first = segments[0];
  const second = segments[1];
  if (!first) return "";

  if (first === BROWSE_ROOT[locale]) {
    if (!second) return "/search";
    return `/search/${SUBSLUG_TO_HANDLE[locale][second] ?? second}`;
  }
  if (first === PRODUCTS_ROOT[locale] && second) {
    return `/product/${SLUG_TO_HANDLE[locale][second] ?? second}`;
  }
  if (first === RETURNS_SLUG[locale] && !second) return "/returns";
  if (first === PRIVACY_SLUG[locale] && !second) return "/privacy";
  return publicRel;
}

/**
 * Retired URLs (the pre-localization /search and /product routes) → their new
 * localized public path, or null when `pathname` isn't a legacy URL. Locale is
 * inferred from the subfolder.
 */
export function legacyRedirect(pathname: string): string | null {
  const locale = localeFromPath(pathname);
  const segments = stripLocale(locale, pathname).split("/").filter(Boolean);
  const first = segments[0];
  const second = segments[1];
  if (!first) return null;

  if (first === "search")
    return second ? categoryPath(locale, second) : browsePath(locale);
  if (first === "product" && second) return productPath(locale, second);
  if (first === "returns" && !second) return returnsPath(locale);
  // El pop-up enlazaba al slug español en todos los idiomas.
  if (
    !second &&
    (first === "privacy" || (locale !== "es" && first === PRIVACY_SLUG.es))
  )
    return privacyPath(locale);
  return null;
}

/**
 * Translate a full pathname from one locale to another. Used by the geo redirect
 * (so a non-Spanish visitor on a Spanish URL lands on the matching page in their
 * language, not on a broken blind prefix) and by the language switcher.
 */
export function translatePath(
  from: Locale,
  to: Locale,
  pathname: string,
): string {
  const rel = stripLocale(from, pathname);
  const segments = rel.split("/").filter(Boolean);
  const first = segments[0];
  const second = segments[1];
  if (!first) return homePath(to);

  if (first === BROWSE_ROOT[from]) {
    if (!second) return browsePath(to);
    const handle = SUBSLUG_TO_HANDLE[from][second];
    return handle
      ? categoryPath(to, handle)
      : withPrefix(to, `/${BROWSE_ROOT[to]}/${second}`);
  }
  if (first === PRODUCTS_ROOT[from] && second) {
    return productPath(to, SLUG_TO_HANDLE[from][second] ?? second);
  }
  if (first === RETURNS_SLUG[from] && !second) return returnsPath(to);
  if (first === PRIVACY_SLUG[from] && !second) return privacyPath(to);
  return withPrefix(to, rel); // static page / unknown
}
