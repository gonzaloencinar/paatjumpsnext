import { localeTag, type Locale } from "./config";

// Importes redondos sin decimales ("10 €"); el resto con céntimos.
export function formatEuros(locale: Locale, value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return new Intl.NumberFormat(localeTag(locale), {
    style: "currency",
    currency: "EUR",
    currencyDisplay: "narrowSymbol",
    ...(Number.isInteger(rounded) ? { minimumFractionDigits: 0 } : {}),
  }).format(rounded);
}
