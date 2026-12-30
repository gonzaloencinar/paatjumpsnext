import { cookies } from "next/headers";
import { getCart } from "lib/shopify";
import { IDENTITY_COOKIE } from "@/lib/crm/identity";
import { LOCALE_COOKIE, defaultLocale } from "@/lib/i18n/config";
import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { verifyIdentityToken } from "@/lib/email/tokens";

// Recuperación de carritos que NO llegan al checkout de Shopify: si el
// visitante está identificado (cookie pj_contact — llegó desde un email del
// CRM o se acaba de suscribir), cada mutación del carrito upsertea una fila
// origin='storefront' en checkouts (id negativo de secuencia; el webhook de
// Shopify nunca la pisa) y lo mete en el flujo de carrito abandonado.
// El recovery_url es el checkoutUrl del carrito: restaura todo en un clic.
// Si el cliente sí pisa el checkout, el webhook casa por cart_token y el
// checkout real toma el relevo (route.ts). Best-effort: jamás rompe el carrito.
// Toda la lógica de datos (contacto suscrito, unicidad por cart_token, id
// negativo, entrada/salida del flujo) vive en la mutation transaccional
// api.carts.trackStorefrontCart.

export async function trackStorefrontCart() {
  try {
    const cookieStore = await cookies();
    const email = verifyIdentityToken(cookieStore.get(IDENTITY_COOKIE)?.value);
    if (!email) return;

    const cart = await getCart();
    if (!cart?.id) return;
    // gid://shopify/Cart/c1-abc…?key=xyz → "c1-abc…" (== cart_token que
    // Shopify pone en checkouts/orders: la llave del matching del webhook)
    const cartToken = cart.id.split("/").pop()?.split("?")[0];
    if (!cartToken) return;

    const lineItems = cart.lines.slice(0, 25).map((line) => ({
      title: line.merchandise.product.title,
      variant:
        line.merchandise.title === "Default Title"
          ? null
          : line.merchandise.title,
      quantity: line.quantity,
      price:
        line.quantity > 0
          ? (Number(line.cost.totalAmount.amount) / line.quantity).toFixed(2)
          : line.cost.totalAmount.amount,
      // gid://shopify/Product/123 → 123 (el mismo id que mandan los webhooks)
      product_id: Number(line.merchandise.product.id.split("/").pop()) || null,
    }));

    await convexMutation(api.carts.trackStorefrontCart, {
      email,
      locale: cookieStore.get(LOCALE_COOKIE)?.value ?? defaultLocale,
      cartToken,
      currency: cart.cost.totalAmount.currencyCode,
      totalPrice: Number(cart.cost.totalAmount.amount),
      lineItems,
      recoveryUrl: cart.checkoutUrl,
    });
  } catch (error) {
    console.error("[local-cart] tracking falló", error);
  }
}
