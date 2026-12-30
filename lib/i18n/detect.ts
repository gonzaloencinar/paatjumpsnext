import { fallbackLocale, isLocale, type Locale } from "./config";

// Idiomas de cada país, por orden de preferencia. Con varios, desempata el
// idioma del navegador (un belga francófono ve francés; si no, neerlandés).
const COUNTRY_LOCALES: Record<string, Locale[]> = {
  ES: ["es"],
  AD: ["es", "fr"],
  IT: ["it"],
  SM: ["it"],
  VA: ["it"],
  PT: ["pt"],
  FR: ["fr"],
  MC: ["fr"],
  LU: ["fr", "de"],
  BE: ["nl", "fr", "de"],
  NL: ["nl"],
  DE: ["de"],
  AT: ["de"],
  LI: ["de"],
  CH: ["de", "fr", "it"],
  GB: ["en"],
  IE: ["en"],
};

// "it-IT,it;q=0.9,en;q=0.8" → ["it", "en"] (solo los idiomas de la tienda).
export function browserLocales(acceptLanguage: string | null): Locale[] {
  return (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return {
        lang: tag.trim().split("-")[0]?.toLowerCase(),
        q: q ? Number(q.trim().slice(2)) || 0 : 1,
      };
    })
    .filter(({ q }) => q > 0)
    .sort((a, b) => b.q - a.q)
    .map(({ lang }) => lang)
    .filter(isLocale);
}

// Idioma para un visitante sin preferencia guardada: manda el país (geo-IP) y,
// en países sin idioma propio en la tienda o sin geo-IP (dev), el navegador.
export function detectLocale(
  country: string,
  acceptLanguage: string | null,
): Locale {
  const browser = browserLocales(acceptLanguage);
  const local = COUNTRY_LOCALES[country];
  if (local?.[0]) return browser.find((l) => local.includes(l)) ?? local[0];
  return browser[0] ?? fallbackLocale;
}
