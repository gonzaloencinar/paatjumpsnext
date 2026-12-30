// Matemática de los packs, compartida por la web (lib/packs.ts) y por el script
// que crea los descuentos en Shopify (tools/packs/sync-discounts.mjs). Los
// precios se editan SOLO en lib/packs.json. Todo en céntimos.
import config from "./packs.json" with { type: "json" };

const cents = (euros) => Math.round(euros * 100);

// Hasta cuántas combas de una familia se siguen encadenando packs (4 = 2+2,
// 5 = 3+2, 6 = 3+3). Por encima se mantiene el ahorro de 6.
export const MAX_TIER = 6;

// savings[n] = ahorro al llevar n combas de la familia: la mejor partición en
// packs de 2, packs de 3 y sueltas.
function savingsTable({ unitPrice, packs }) {
  const table = [0, 0];
  for (let n = 2; n <= MAX_TIER; n++) {
    let best = table[n - 1];
    for (const [size, price] of Object.entries(packs)) {
      if (Number(size) > n) continue;
      const saving = Number(size) * cents(unitPrice) - cents(price);
      best = Math.max(best, table[n - Number(size)] + saving);
    }
    table[n] = best;
  }
  return table;
}

export const SAVINGS = {
  segmentada: savingsTable(config.families.segmentada),
  pvc: savingsTable(config.families.pvc),
};

// Pack mixto 1 segmentada + 1 PVC.
export const MIX_SAVING =
  cents(config.families.segmentada.unitPrice) +
  cents(config.families.pvc.unitPrice) -
  cents(config.mixPrice);

// 3 combas mezclando familias: el ahorro del pack de 3 más modesto, para que
// nunca mejore un pack de 3 de la misma familia.
export const MIX3_SAVING = Math.min(SAVINGS.segmentada[3], SAVINGS.pvc[3]);

// Ahorro total (céntimos) para s segmentadas + p PVC. Replica lo que elige
// Shopify: los packs de cada familia se suman entre sí; los mixtos no se
// acumulan con nada, y gana la opción más barata para el cliente.
export function packSavingCents(s, p) {
  const family =
    SAVINGS.segmentada[Math.min(s, MAX_TIER)] +
    SAVINGS.pvc[Math.min(p, MAX_TIER)];
  const mix = s > 0 && p > 0 ? MIX_SAVING : 0;
  const mix3 = s + p >= 3 ? MIX3_SAVING : 0;
  return Math.max(family, mix, mix3);
}

export default config;
