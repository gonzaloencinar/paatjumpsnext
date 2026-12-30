# Píxel de Meta

«Web Paat Jumps», ID `1887979068783060`, en la cuenta publicitaria «Paat Jumps Cuenta Publicitaria». El otro píxel de la cuenta, «Web FitComba», es de fitcomba.com: no mezclarlos.

| Evento             | Cuándo                       | Dónde está                                 |
| ------------------ | ---------------------------- | ------------------------------------------ |
| `PageView`         | Cada página                  | `components/analytics/meta-pixel.tsx`      |
| `ViewContent`      | Ficha de producto            | `components/analytics/meta-pixel.tsx`      |
| `AddToCart`        | Añadir una comba o un pack   | `components/cart/cart-context.tsx`         |
| `InitiateCheckout` | Botón de pagar del carrito   | `components/cart/modal.tsx`                |
| `Purchase`         | Pedido completado en Shopify | Píxel personalizado de Shopify (más abajo) |

- Solo funciona en `www.paatjumps.com`: ni en local ni en las previews.
- `/resenas` no se mide, porque su enlace lleva la firma del pedido en la URL.
- El id de producto es el número de la variante, el mismo del catálogo de la app de Meta de Shopify (1781540736875778). No es el de `/feeds/google.xml`.
- Carga sin pedir consentimiento: la tienda no tiene aviso de cookies (decisión de Gonzalo, 30-dic-2026).

## Compra (Shopify)

En la app de Meta de Shopify, dejar desactivado el uso compartido de datos de clientes (el catálogo sí se usa): si no, algunas compras saldrían dos veces. Por sí sola no mide España, porque Shopify le exige un consentimiento que la tienda no pide.

El checkout es de Shopify y la web no llega hasta él. En Shopify: Configuración → Eventos de clientes → Añadir píxel personalizado, nombre «Meta Purchase», permiso «No obligatorio», pegar esto, Guardar y Conectar:

```js
const PIXEL_ID = "1887979068783060";
const numericId = (id) =>
  String(id ?? "")
    .split("/")
    .pop();

analytics.subscribe("checkout_completed", async (event) => {
  const checkout = event.data.checkout;
  // Las cookies de Meta que dejó la web unen la compra con el anuncio.
  const [fbp, fbc] = await Promise.all([
    browser.cookie.get("_fbp").catch(() => ""),
    browser.cookie.get("_fbc").catch(() => ""),
  ]);
  const contents = checkout.lineItems
    .filter((line) => line.variant)
    .map((line) => ({
      id: numericId(line.variant.id),
      quantity: line.quantity,
      item_price: line.variant.price.amount,
    }));
  const params = new URLSearchParams({
    id: PIXEL_ID,
    ev: "Purchase",
    eid: `order_${numericId(checkout.order?.id) || checkout.token}`,
    dl: "https://checkout.paatjumps.com/",
    ts: String(Date.now()),
    "cd[value]": String(checkout.totalPrice.amount),
    "cd[currency]": checkout.currencyCode,
    "cd[content_type]": "product",
    "cd[content_ids]": JSON.stringify(contents.map((c) => c.id)),
    "cd[contents]": JSON.stringify(contents),
  });
  if (fbp) params.set("fbp", fbp);
  if (fbc) params.set("fbc", fbc);
  await fetch(`https://www.facebook.com/tr/?${params}`, {
    mode: "no-cors",
    keepalive: true,
  });
});
```
