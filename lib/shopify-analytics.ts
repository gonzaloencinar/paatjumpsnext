import type { StorefrontAnalytics } from "@shopify/hydrogen";

// Canal de eventos que crea components/analytics/shopify-scripts.tsx. Guarda
// los eventos hasta que Shopify confirma que puede medir a este visitante.
export function publishShopify(
  ...args: Parameters<StorefrontAnalytics["publish"]>
) {
  try {
    // El enlace para opinar lleva la firma del pedido en la URL.
    if (window.location.pathname.endsWith("/resenas")) return;
    const { Shopify } = window as unknown as {
      Shopify?: { analytics?: StorefrontAnalytics };
    };
    Shopify?.analytics?.publish(...args);
  } catch {
    // Medir nunca debe romper la tienda.
  }
}
