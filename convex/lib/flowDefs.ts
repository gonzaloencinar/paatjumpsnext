// Flujos de email automáticos (adaptados de los de Irons Cafe Racer): qué
// emails tiene cada flujo, cuánto espera y quién recibe cada variante. Módulo
// puro, sin imports: lo usan Convex (decide qué toca) y Next (lo envía y lo
// enseña en /admin/automations). Los textos están en lib/flows/copy/<idioma>.ts.
// Ver docs/email-flujos.md.

const MINUTE = 1;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Un mismo email no se repite a la misma persona antes de esto en los flujos
// con `cap` (los que se pueden disparar muchas veces).
export const CAP_MS = 30 * DAY * 60_000;

export const FLOW_KEYS = [
  "welcome",
  "welcome_resend",
  "checkout",
  "cart",
  "browse",
  "site",
  "post_purchase",
  "review",
  "winback",
  "back_in_stock",
] as const;
export type FlowKey = (typeof FLOW_KEYS)[number];

export const EMAIL_IDS = [
  "welcome_1",
  "welcome_1b",
  "welcome_2",
  "welcome_3",
  "welcome_4",
  "welcome_5",
  "welcome_6",
  "welcome_7",
  "welcome_resend",
  "checkout_1",
  "checkout_2",
  "checkout_3",
  "checkout_4a",
  "checkout_4b",
  "checkout_5",
  "cart_1",
  "cart_2",
  "cart_3a",
  "cart_3b",
  "browse_1",
  "browse_2",
  "site_1",
  "post_1a",
  "post_1b",
  "post_2",
  "post_3",
  "review_1",
  "review_2",
  "winback_1",
  "winback_2",
  "winback_3",
  "back_in_stock",
] as const;
export type FlowEmailId = (typeof EMAIL_IDS)[number];

// no_orders / has_orders: nunca ha comprado / ya es cliente.
// first_order / repeat_order: su primera compra / ya había comprado antes.
// not_opened: no ha abierto ningún email del flujo (exige que Resend mida
// aperturas; si no hay ni una apertura registrada, no se envía).
export type FlowCondition =
  | "no_orders"
  | "has_orders"
  | "first_order"
  | "repeat_order"
  | "not_opened";

export type FlowStep = {
  delay: number; // minutos desde el paso anterior (o desde el disparo)
  // Se envía la primera variante cuya condición se cumpla; si ninguna, el paso
  // se salta y el flujo sigue.
  emails: { id: FlowEmailId; when?: FlowCondition }[];
};

export type FlowDef = {
  name: string;
  trigger: string; // descripción para el admin
  exit: string; // ídem
  exitOnOrder: boolean;
  cap: boolean;
  steps: FlowStep[];
};

export const FLOWS: Record<FlowKey, FlowDef> = {
  welcome: {
    name: "Bienvenida",
    trigger: "Se apunta en el pop-up o la barra del 10%",
    exit: "Compra",
    exitOnOrder: true,
    cap: false,
    steps: [
      { delay: 0, emails: [{ id: "welcome_1" }] },
      { delay: DAY, emails: [{ id: "welcome_1b", when: "not_opened" }] },
      { delay: DAY, emails: [{ id: "welcome_2" }] },
      { delay: 2 * DAY, emails: [{ id: "welcome_3" }] },
      { delay: 2 * DAY, emails: [{ id: "welcome_4" }] },
      { delay: 2 * DAY, emails: [{ id: "welcome_5" }] },
      { delay: 2 * DAY, emails: [{ id: "welcome_6" }] },
      { delay: 2 * DAY, emails: [{ id: "welcome_7" }] },
    ],
  },
  welcome_resend: {
    name: "Bienvenida · Reenvío del código",
    trigger: "Ya estaba suscrito y vuelve a pedir el 10%",
    exit: "Compra",
    exitOnOrder: true,
    cap: false,
    steps: [
      { delay: 0, emails: [{ id: "welcome_resend", when: "no_orders" }] },
    ],
  },
  checkout: {
    name: "Checkout abandonado",
    trigger: "Llega al checkout con su email y no termina",
    exit: "Compra o vacía el carrito",
    exitOnOrder: true,
    cap: true,
    steps: [
      { delay: HOUR, emails: [{ id: "checkout_1" }] },
      { delay: DAY, emails: [{ id: "checkout_2" }] },
      { delay: DAY, emails: [{ id: "checkout_3" }] },
      {
        delay: DAY,
        emails: [
          { id: "checkout_4a", when: "no_orders" },
          { id: "checkout_4b", when: "has_orders" },
        ],
      },
      { delay: 2 * DAY, emails: [{ id: "checkout_5", when: "no_orders" }] },
    ],
  },
  cart: {
    name: "Carrito abandonado",
    trigger: "Añade al carrito (visitante identificado) y no va al checkout",
    exit: "Empieza el checkout, compra o vacía el carrito",
    exitOnOrder: true,
    cap: true,
    steps: [
      { delay: 2 * HOUR, emails: [{ id: "cart_1" }] },
      { delay: DAY, emails: [{ id: "cart_2" }] },
      {
        delay: 2 * DAY,
        emails: [
          { id: "cart_3a", when: "no_orders" },
          { id: "cart_3b", when: "has_orders" },
        ],
      },
    ],
  },
  browse: {
    name: "Vista de producto",
    trigger: "Mira una comba (visitante identificado) y no la añade",
    exit: "Añade al carrito, empieza el checkout o compra",
    exitOnOrder: true,
    cap: true,
    steps: [
      { delay: HOUR, emails: [{ id: "browse_1" }] },
      { delay: DAY, emails: [{ id: "browse_2" }] },
    ],
  },
  site: {
    name: "Abandono del sitio",
    trigger: "Entra en la web (visitante identificado) y no mira ninguna comba",
    exit: "Mira un producto, añade al carrito, empieza el checkout o compra",
    exitOnOrder: true,
    cap: true,
    steps: [{ delay: 2 * HOUR, emails: [{ id: "site_1" }] }],
  },
  post_purchase: {
    name: "Post-compra",
    trigger: "Hace un pedido",
    exit: "El pedido se cancela o se reembolsa",
    exitOnOrder: false,
    cap: false,
    steps: [
      {
        delay: DAY,
        emails: [
          { id: "post_1a", when: "first_order" },
          { id: "post_1b", when: "repeat_order" },
        ],
      },
      { delay: 6 * DAY, emails: [{ id: "post_2" }] },
      { delay: 23 * DAY, emails: [{ id: "post_3" }] },
    ],
  },
  review: {
    name: "Reseñas",
    trigger: "17 días después de un pedido ya enviado",
    exit: "Escribe una reseña, o el pedido se cancela o se reembolsa",
    exitOnOrder: false,
    cap: false,
    steps: [
      // Tras la secuencia de FitComba, que acaba el día 16 (fitcombaLeads.ts).
      { delay: 17 * DAY, emails: [{ id: "review_1" }] },
      { delay: 5 * DAY, emails: [{ id: "review_2" }] },
    ],
  },
  winback: {
    name: "Winback",
    trigger: "90 días sin volver a comprar",
    exit: "Vuelve a comprar",
    exitOnOrder: false,
    cap: false,
    steps: [
      { delay: 90 * DAY, emails: [{ id: "winback_1" }] },
      { delay: 7 * DAY, emails: [{ id: "winback_2" }] },
      { delay: 7 * DAY, emails: [{ id: "winback_3" }] },
    ],
  },
  back_in_stock: {
    name: "Aviso de stock",
    trigger: "Pide aviso en una comba agotada y vuelve a haber",
    exit: "—",
    exitOnOrder: false,
    cap: false,
    steps: [{ delay: 0, emails: [{ id: "back_in_stock" }] }],
  },
};

export function isFlowKey(value: string): value is FlowKey {
  return (FLOW_KEYS as readonly string[]).includes(value);
}

export function isFlowEmailId(value: string): value is FlowEmailId {
  return (EMAIL_IDS as readonly string[]).includes(value);
}

// Idiomas de la tienda: espejo de lib/i18n/config.ts (Convex no puede importar
// de ahí). lib/flows/copy/index.ts falla al compilar si dejan de coincidir.
export const FLOW_LOCALES = ["es", "en", "it", "pt", "fr", "nl", "de"] as const;
export type FlowLocale = (typeof FLOW_LOCALES)[number];

// "pt-PT", "es-ES", "EN"… → idioma de la tienda, o null si no lo tenemos.
export function toLocale(value: string | null | undefined): FlowLocale | null {
  const code = (value ?? "").trim().toLowerCase().split(/[-_]/)[0] ?? "";
  if ((FLOW_LOCALES as readonly string[]).includes(code)) {
    return code as FlowLocale;
  }
  // Lenguas cooficiales del checkout de Shopify: esos clientes leen español.
  return ["ca", "gl", "eu"].includes(code) ? "es" : null;
}
