# Analítica de Shopify

La tienda manda sus visitas a Shopify para que el panel calcule sesiones y tasa de conversión. Usa la librería oficial `@shopify/hydrogen` con el canal `headless`.

| Evento                             | Cuándo                                       |
| ---------------------------------- | -------------------------------------------- |
| `page_viewed`                      | Páginas sin evento propio (inicio, blog…)    |
| `product_viewed`                   | Ficha                                        |
| `collection_viewed`                | Categoría                                    |
| `search_viewed`                    | Búsqueda                                     |
| `product_added_to_cart`            | Cuando Shopify confirma que la cantidad sube |
| Llegada al checkout, pago y compra | Los mide el propio checkout de Shopify       |

- `components/analytics/shopify-scripts.tsx`: scripts de Shopify. Solo en producción; `SHOPIFY_ANALYTICS=1` los enciende en local (ojo: manda eventos reales).
- `components/analytics/shopify-events.tsx`: los eventos.
- `app/api/unstable/graphql.json/route.ts`: consulta el consentimiento desde nuestro dominio, con la IP del visitante. La ruta la fija Shopify: no moverla.
- `lib/shopify/index.ts` (`shopifySessionHeaders`): pasa la sesión al carrito. La `checkoutUrl` sale con `_s`, `_y` y `_cs`, y así la compra cuenta en la misma sesión que la visita.
- `/resenas` no se mide, porque su enlace lleva la firma del pedido.

## Consentimiento

Shopify decide a quién se puede medir según Configuración → Privacidad del cliente. Desde el 1-ene-2027 no se exige consentimiento ni hay banner de cookies en ninguna región (decisión de Gonzalo, avisado de la normativa). Se comprueba en la consola con `Shopify.customerPrivacy.analyticsProcessingAllowed()`. No forzar el consentimiento desde el código.

Sin esa exigencia, los píxeles de las apps también se ejecutan en el checkout. El de la app de Meta es el que manda las compras a Meta (ver `meta-pixel.md`): no desactivarlo sin volver a encender el envío propio.
