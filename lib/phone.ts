import type { Locale } from "lib/i18n/config";

// Teléfono escrito a mano → E.164 ("612 345 678" → "+34612345678"). Sin
// prefijo se usa el del país del visitante (geo-IP) y, si no lo conocemos, el
// del idioma. null si no parece un teléfono.

const PREFIX: Record<string, string> = {
  ES: "34", PT: "351", IT: "39", FR: "33", DE: "49", NL: "31", BE: "32",
  AT: "43", CH: "41", LU: "352", GB: "44", IE: "353", PL: "48", DK: "45",
  SE: "46", FI: "358", GR: "30", CZ: "420", RO: "40", HU: "36", BG: "359",
  HR: "385", SI: "386", SK: "421", EE: "372", LV: "371", LT: "370", CY: "357",
  MT: "356", US: "1", CA: "1", MX: "52", AR: "54", CL: "56", CO: "57",
}; // prettier-ignore

const LOCALE_COUNTRY: Partial<Record<Locale, string>> = {
  es: "ES", pt: "PT", it: "IT", fr: "FR", nl: "NL", de: "DE",
}; // prettier-ignore

// En estos países el 0 inicial es solo para llamar desde dentro.
const TRUNK_ZERO = new Set([
  "FR", "DE", "NL", "BE", "AT", "CH", "GB", "IE", "SE", "FI", "RO", "BG", "HR", "SI", "SK",
]); // prettier-ignore

export function normalizePhone(
  raw: string,
  country: string | undefined,
  locale: Locale,
): string | null {
  const compact = raw.replace(/[\s().\-/]/g, "").replace(/^00/, "+");
  let phone = compact;
  if (!compact.startsWith("+")) {
    const known = (country ?? "").toUpperCase();
    const from = PREFIX[known] ? known : LOCALE_COUNTRY[locale];
    if (!from) return null;
    const national = TRUNK_ZERO.has(from) ? compact.replace(/^0/, "") : compact;
    phone = `+${PREFIX[from]}${national}`;
  }
  return /^\+[1-9]\d{8,14}$/.test(phone) ? phone : null;
}
