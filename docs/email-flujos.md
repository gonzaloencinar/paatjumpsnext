# Flujos de email automáticos

Adaptación de los flujos de Klaviyo de Irons Cafe Racer. Todo se decide en Convex y se envía con Resend, en el idioma de cada persona (es, en, it, pt, fr, nl, de).

## Dónde está cada cosa

| Qué                                           | Dónde                                        |
| --------------------------------------------- | -------------------------------------------- |
| Flujos, esperas, condiciones y salidas        | `convex/lib/flowDefs.ts`                     |
| Entradas y salidas (pedidos, carritos, altas) | `convex/lib/flows.ts`                        |
| Qué toca a quién, visitas, avisos de stock    | `convex/flows.ts`                            |
| Montaje y envío                               | `lib/flows/engine.ts`, `lib/flows/render.ts` |
| Textos por idioma                             | `lib/flows/copy/<idioma>.ts`                 |
| Códigos de descuento                          | `lib/flows/offer.ts`                         |
| Pop-up y barra de arriba                      | `components/marketing/welcome-offer.tsx`     |
| Panel                                         | `/admin/automations`                         |

La tarea de cada minuto de Convex (`jobs:emails`, en `convex/jobs.ts`) envía lo pendiente; el email con el código sale en el momento del alta. Los avisos de stock van en `jobs:store`, cada 10 minutos.

## Reglas

- Solo reciben flujos los contactos `subscribed`. El aviso de stock es la excepción: lo pide la persona, así que ignora la baja de marketing (no los rebotes).
- Hay como mucho una inscripción activa por persona y flujo.
- Checkout, carrito, producto y sitio no repiten el mismo email en 30 días.
- Un pedido corta los flujos de venta y arranca post-compra, reseñas y winback.
- Un flujo apagado saca a quien tuviera dentro: al encenderlo no salen emails atrasados.
- `welcome_1b` (no abrió el primero) necesita que Resend mida aperturas. Sin ninguna apertura registrada no se envía.
- Las reseñas se piden 17 días después del pedido y solo si consta como enviado. El enlace lleva a `/resenas` (ver `docs/resenas.md`).

## Convivencia con FitComba

FitComba también escribe a compradores y suscriptores desde hola@paatjumps.com (5 emails en una semana, una sola vez por persona). `convex/fitcombaLeads.ts` no le pasa a nadie que esté en medio de un flujo nuestro o que haya comprado hace menos de 7 días. Calendario tras un pedido:

| Día     | Email                             |
| ------- | --------------------------------- |
| 1       | Gracias (post-compra)             |
| 7       | Ajusta tu comba (post-compra)     |
| 8 a 16  | Secuencia de FitComba             |
| 17 y 22 | Petición de reseña y recordatorio |
| 30      | La otra comba (post-compra)       |
| 90      | Winback                           |

Si se cambian las esperas de post-compra o reseñas, hay que respetar ese hueco. Puede coincidir algún email si vuelve a comprar o deja un carrito a medias mientras recibe la secuencia de FitComba.

## Idioma

`contacts.locale` guarda el último idioma en que se ha visto a la persona: alta, navegación, checkout o pedido. Sin dato, español.

## Descuentos

`PAATJUMPS10` (10 %, bienvenida) y `VUELVE15` (15 %, recuperación), un uso por cliente y combinables con los packs. Se crean en Shopify al activar desde el panel un flujo que los use. Si hay una promoción anunciada en la web con más descuento, los emails y el pop-up ofrecen esa.

## Pop-up

Sale a los 6 segundos, al ir a salir (escritorio) o al pulsar la barra. Primero guarda el email; el teléfono es un segundo paso opcional. Cerrarlo lo silencia 14 días. A quien ya está identificado o lleva el código le sale la barra de envío gratis.

## Estado

En producción desde el 30/12/2026, con los diez flujos activos. Resend mide aperturas y clics con el subdominio `links.paatjumps.com` (CNAME en Cloudflare, sin proxy).
