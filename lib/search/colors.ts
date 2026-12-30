// Maps human color names (Spanish + a few English) to display hex values, used
// to render color swatches for the "Color" facet. This is presentation only —
// the actual filter values still come from Shopify's facet data.
const COLOR_HEX: Record<string, string> = {
  negra: "#1c1c1c",
  negro: "#1c1c1c",
  blanca: "#f5f5f5",
  blanco: "#f5f5f5",
  gris: "#9ca3af",
  naranja: "#ea580c",
  amarilla: "#facc15",
  amarillo: "#facc15",
  roja: "#dc2626",
  rojo: "#dc2626",
  rosa: "#ec4899",
  fucsia: "#e11d8f",
  magenta: "#d6136b", // igual en los 7 idiomas; tono de las cuentas en la foto
  morada: "#9333ea",
  morado: "#9333ea",
  purpura: "#9333ea",
  violeta: "#7c3aed",
  azul: "#2563eb",
  celeste: "#38bdf8",
  turquesa: "#14b8a6",
  verde: "#16a34a",
  lima: "#84cc16",
  marron: "#92400e",
  beige: "#e7d8b1",
  dorada: "#d4af37",
  dorado: "#d4af37",
  plateada: "#c7cdd4",
  plateado: "#c7cdd4",
  // English labels (if color metafield values get translated in Shopify).
  black: "#1c1c1c",
  white: "#f5f5f5",
  grey: "#9ca3af",
  gray: "#9ca3af",
  orange: "#ea580c",
  yellow: "#facc15",
  red: "#dc2626",
  pink: "#ec4899",
  fuchsia: "#e11d8f",
  purple: "#9333ea",
  violet: "#7c3aed",
  blue: "#2563eb",
  "sky blue": "#38bdf8",
  turquoise: "#14b8a6",
  green: "#16a34a",
  lime: "#84cc16",
  brown: "#92400e",
  gold: "#d4af37",
  golden: "#d4af37",
  silver: "#c7cdd4",
  // Italiano (verde, rosa y lime ya están arriba).
  nera: "#1c1c1c",
  arancione: "#ea580c",
  viola: "#7c3aed",
  blu: "#2563eb",
  // Português
  preta: "#1c1c1c",
  laranja: "#ea580c",
  // Français
  noire: "#1c1c1c",
  verte: "#16a34a",
  vert: "#16a34a",
  rose: "#ec4899",
  bleu: "#2563eb",
  violette: "#7c3aed",
  // Nederlands
  zwart: "#1c1c1c",
  oranje: "#ea580c",
  roze: "#ec4899",
  groen: "#16a34a",
  appelgroen: "#16a34a",
  bosgroen: "#16a34a",
  kobaltblauw: "#2563eb",
  paars: "#7c3aed",
  limoengroen: "#84cc16",
  // Deutsch (normalize() quita la diéresis: grün → grun).
  schwarz: "#1c1c1c",
  grun: "#16a34a",
  apfelgrun: "#16a34a",
  waldgrun: "#16a34a",
  kobaltblau: "#2563eb",
  violett: "#7c3aed",
  limette: "#84cc16",
};

const normalize = (label: string) =>
  label.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); // strip accents

const STOP_WORDS = new Set([
  "y",
  "de",
  "con",
  "la",
  "el",
  "and",
  "with",
  "e",
  "et",
]);

/**
 * Returns up to two hex colors found in a label. Handles multi-tone names like
 * "Rosa y Negra" so the swatch can render a split/gradient.
 */
export function swatchColors(label: string): string[] {
  const normalizedFull = normalize(label);
  const hexes: string[] = [];

  const exact = COLOR_HEX[normalizedFull];
  if (exact) hexes.push(exact);

  if (hexes.length < 2) {
    for (const token of normalizedFull.split(/[\s/\-,]+/)) {
      if (STOP_WORDS.has(token)) continue;
      const hex = COLOR_HEX[token];
      if (hex && !hexes.includes(hex)) {
        hexes.push(hex);
        if (hexes.length === 2) break;
      }
    }
  }

  return hexes;
}
