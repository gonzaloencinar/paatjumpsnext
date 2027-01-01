# Píxel de Meta

«Web Paat Jumps», ID `1887979068783060`, en la cuenta publicitaria «Paat Jumps Cuenta Publicitaria». El otro píxel de la cuenta, «Web FitComba», es de fitcomba.com: no mezclarlos.

| Evento             | Cuándo                     | Dónde está                            |
| ------------------ | -------------------------- | ------------------------------------- |
| `PageView`         | Cada página                | `components/analytics/meta-pixel.tsx` |
| `ViewContent`      | Ficha de producto          | `components/analytics/meta-pixel.tsx` |
| `AddToCart`        | Añadir una comba o un pack | `components/cart/cart-context.tsx`    |
| `InitiateCheckout` | Llegada al checkout        | App de Meta de Shopify                |
| `Purchase`         | Pago en el checkout        | App de Meta de Shopify                |

- Solo funciona en `www.paatjumps.com`: ni en local ni en las previews.
- `/resenas` no se mide, porque su enlace lleva la firma del pedido en la URL.
- El id de producto es el número de la variante, el mismo del catálogo de la app de Meta de Shopify (1781540736875778). No es el de `/feeds/google.xml`.
- Carga sin pedir consentimiento: la tienda no tiene aviso de cookies (decisión de Gonzalo, 30-dic-2026).

## Compra

La manda la app de Meta de Shopify, con su píxel en el checkout y desde su servidor. Incluye el email del comprador. Depende de que Shopify no exija consentimiento (ver `shopify-analitica.md`): si se vuelve a exigir, las compras de quien no acepte dejan de llegar.

No añadir otro píxel de compra en Shopify: contaría las ventas dos veces.

### Envío propio, desactivado

Hasta el 2-ene-2027 la mandaba nuestro servidor (`convex/metaPurchases.ts`) con el aviso de pedido nuevo. Se desactivó porque el pedido #1052 llegó también por la app. La llamada está comentada en `app/api/webhooks/shopify/route.ts`; para volver a usarla, descomentarla y desactivar el píxel de la app en Shopify → Configuración → Eventos de clientes.

- El `InitiateCheckout` del botón de pagar también está comentado, en `components/cart/modal.tsx`: volver a activarlo a la vez.
- Las cookies `_fbp` y `_fbc` siguen viajando en el carrito como atributos ocultos y quedan en el pedido.
- Solo pedidos de la tienda online (`source_name`: `channel:29425996`, el canal de nuestra app, o `web`), nunca los de prueba.
- Token en `META_CAPI_TOKEN` (variables de Convex, producción).
- Si Meta falla, Convex reintenta a 1 min, 10 min, 1 h y 6 h.
