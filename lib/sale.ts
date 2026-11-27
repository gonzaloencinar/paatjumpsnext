// Campañas de rebajas con fecha (Black Friday / Cyber Monday 2026).
//
// El descuento REAL lo aplica Shopify: descuento automático "Black Friday +
// Cyber Monday −20%" (gid://shopify/DiscountAutomaticNode/2298715603276),
// −20% en todo, de vie 27-nov 00:00 a lun 30-nov 23:59 (Madrid), acumulable
// con los códigos de afiliado. Aquí solo hay un ESPEJO de esas fechas para la
// web: skin (data-skin en <html>), barra con cuenta atrás y precios tachados.
// Si se cambian las fechas o el % en Shopify, cámbialos también aquí.
//
// El layout lo evalúa en cada petición (es dinámico por cookies), así que las
// skins entran y salen solas a su hora sin desplegar nada.

export type SaleSkin = "black-friday" | "cyber-monday";

export type Sale = {
  skin: SaleSkin;
  percentage: number;
  // Fin de esta skin (ms epoch): lo usa la cuenta atrás de la barra.
  endsAt: number;
};

// Medianoche de Madrid en noviembre = 23:00 UTC del día anterior (CET, UTC+1).
const SCHEDULE: (Sale & { startsAt: number })[] = [
  {
    skin: "black-friday",
    percentage: 20,
    startsAt: Date.parse("2026-11-26T23:00:00Z"), // vie 27-nov 00:00
    endsAt: Date.parse("2026-11-29T23:00:00Z"), // lun 30-nov 00:00
  },
  {
    skin: "cyber-monday",
    percentage: 20,
    startsAt: Date.parse("2026-11-29T23:00:00Z"), // lun 30-nov 00:00
    endsAt: Date.parse("2026-11-30T23:00:00Z"), // mar 1-dic 00:00
  },
];

export function activeSale(now: number): Sale | null {
  const sale = SCHEDULE.find((s) => s.startsAt <= now && now < s.endsAt);
  if (!sale) return null;
  return { skin: sale.skin, percentage: sale.percentage, endsAt: sale.endsAt };
}

// Precio con el descuento de la campaña, redondeado a céntimos como Shopify.
export function salePrice(amount: number, percentage: number) {
  return Math.round(amount * (100 - percentage)) / 100;
}
