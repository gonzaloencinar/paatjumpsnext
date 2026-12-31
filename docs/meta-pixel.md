# Píxel de Meta

«Web Paat Jumps», ID `1887979068783060`, en la cuenta publicitaria «Paat Jumps Cuenta Publicitaria». El otro píxel de la cuenta, «Web FitComba», es de fitcomba.com: no mezclarlos.

| Evento             | Cuándo                     | Dónde está                            |
| ------------------ | -------------------------- | ------------------------------------- |
| `PageView`         | Cada página                | `components/analytics/meta-pixel.tsx` |
| `ViewContent`      | Ficha de producto          | `components/analytics/meta-pixel.tsx` |
| `AddToCart`        | Añadir una comba o un pack | `components/cart/cart-context.tsx`    |
| `InitiateCheckout` | Botón de pagar del carrito | `components/cart/modal.tsx`           |
| `Purchase`         | Pedido nuevo en Shopify    | `convex/metaPurchases.ts`             |

- Solo funciona en `www.paatjumps.com`: ni en local ni en las previews.
- `/resenas` no se mide, porque su enlace lleva la firma del pedido en la URL.
- El id de producto es el número de la variante, el mismo del catálogo de la app de Meta de Shopify (1781540736875778). No es el de `/feeds/google.xml`.
- Carga sin pedir consentimiento: la tienda no tiene aviso de cookies (decisión de Gonzalo, 30-dic-2026).

## Compra

La manda el servidor (`convex/metaPurchases.ts`) cuando Shopify avisa de un pedido nuevo (`orders/create`). En el checkout de Shopify un píxel normal no se ejecuta en España, porque exige un consentimiento que la tienda no pide.

- Al ir a pagar, las cookies `_fbp` y `_fbc` viajan en el carrito como atributos ocultos y vuelven con el pedido: unen la compra con el anuncio. Además van la IP y el navegador del comprador. No se mandan email, teléfono ni nombre.
- Solo pedidos de la tienda online (`source_name`: `channel:29425996`, el canal
  de nuestra app, o `web`), nunca los de prueba.
- Token en `META_CAPI_TOKEN` (variables de Convex, producción). Se genera en el Administrador de eventos → Web Paat Jumps → Configuración → API de conversiones. Sin él no se manda nada.
- Si Meta falla, Convex reintenta a 1 min, 10 min, 1 h y 6 h. Los fallos salen en sus logs como `Meta Purchase order_…`.

No añadir un píxel personalizado de compra en Shopify: contaría las ventas dos veces. La app de Meta de Shopify se usa por el catálogo; conviene tener desactivado su uso compartido de datos de clientes por el mismo motivo.
