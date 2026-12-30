import { feedItemId } from "lib/merchant";

// Píxel de Meta «Web Paat Jumps» (docs/meta-pixel.md). Es distinto del de
// FitComba, que vive en la misma cuenta. La compra no se mide aquí sino en el
// checkout de Shopify, con el píxel personalizado de ese mismo documento.
const PIXEL_ID = "1887979068783060";

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
  allowDuplicatePageViews?: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

// Código base de Meta: cola de eventos + carga diferida de fbevents.js.
function loadPixel(): Fbq {
  if (window.fbq) return window.fbq;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // Las navegaciones internas las cuenta MetaPixel; si no, saldrían dobles.
  fbq.disablePushState = true;
  // Meta descarta por defecto todo PageView después del primero.
  fbq.allowDuplicatePageViews = true;
  window.fbq = fbq;
  window._fbq ??= fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  // Sin eventos automáticos: Meta no lee botones ni formularios de la tienda.
  fbq("set", "autoConfig", false, PIXEL_ID);
  fbq("init", PIXEL_ID);
  return fbq;
}

export function trackMeta(event: string, data?: Record<string, unknown>) {
  try {
    // Solo la web real: ni en local ni en las previews de Vercel.
    if (window.location.hostname !== "www.paatjumps.com") return;
    // El enlace para opinar lleva la firma del pedido en la URL, y el píxel
    // manda la URL entera.
    if (window.location.pathname.endsWith("/resenas")) return;
    const fbq = loadPixel();
    if (data) fbq("track", event, data);
    else fbq("track", event);
  } catch {
    // Medir nunca debe romper la tienda.
  }
}

export type MetaItem = {
  productId: string;
  variantId: string;
  quantity: number;
  price: number; // por unidad
};

// Los ids son los del archivo de productos (lib/merchant.ts), para poder usar
// ese mismo archivo como catálogo en Meta.
export function metaItems(items: MetaItem[], currency: string, value?: number) {
  const contents = items.map((item) => ({
    id: feedItemId(item.productId, item.variantId),
    quantity: item.quantity,
    item_price: item.price,
  }));
  const total =
    value ?? items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return {
    content_type: "product",
    content_ids: [...new Set(contents.map((c) => c.id))],
    contents,
    value: Math.round(total * 100) / 100,
    currency,
  };
}

// Un pack añade sus combas de una en una: salen juntas en un solo AddToCart.
let added: MetaItem[] = [];

export function trackMetaAddToCart(item: MetaItem, currency: string) {
  added.push(item);
  if (added.length > 1) return;
  queueMicrotask(() => {
    const items = added;
    added = [];
    trackMeta("AddToCart", metaItems(items, currency));
  });
}
