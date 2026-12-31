# Facturación en Holded — tickets de venta y rectificativas

> Estado: **implementado, probado en vivo y en producción (2026-08-06)**. Backfill
> histórico ejecutado (T260001–T260022). Emisión automática + email activa en el
> tarea `jobs:holded` de Convex; rectificativas automáticas por webhook `refunds/create`.

Integración de la contabilidad de ventas de la tienda con **Holded** (misma
cuenta donde Gonzalo emite sus facturas freelance F26xxxx): cada pedido pagado
de Shopify genera un **ticket de venta** (sales receipt, factura simplificada
B2C) con su IVA desglosado, y cada devolución de un pedido ya facturado genera
una **rectificativa** (credit note / abono).

---

## 1. Visión funcional

| Evento                                           | Documento en Holded                             | Serie                     | Email al cliente                                |
| ------------------------------------------------ | ----------------------------------------------- | ------------------------- | ----------------------------------------------- |
| Pedido pagado (nuevo, desde 2026-08-06)          | Ticket de venta aprobado + cobro registrado     | "Línea T" (`T[YY]%%%%`)   | Sí (envío de Holded, con PDF; ES/EN según país) |
| Pedido histórico (backfill, jul-2026)            | Ticket de venta aprobado + cobro registrado     | Ídem (T260001–T260022)    | No                                              |
| Devolución (total o parcial) de pedido facturado | Rectificativa aprobada + salida de caja         | "Línea CN" (`CN[YY]%%%%`) | No                                              |
| Devolución de pedido **no** facturado aún        | Nada: el pedido queda `skipped` y no se factura | —                         | —                                               |

- Los tickets se ven en Holded en **Ventas → Tickets** (no en Facturas).
- Los cobros y devoluciones se registran en la cuenta de tesorería **"Shopify"**
  (tipo pasarela, creada por API) para no ensuciar las cuentas bancarias reales
  de cara a la conciliación (Shopify liquida a BBVA en payouts agregados netos
  de comisiones, que no casan 1:1 con los tickets).
- Contactos: se busca por email exacto en Holded y, si no existe, se crea como
  cliente persona física con la dirección de facturación del pedido.
- Qué se factura: pedidos `paid`, no test, no cancelados, sin devoluciones y
  con total > 0. Lo demás queda registrado como `skipped` con el motivo.

## 2. IVA — de dónde sale y cómo se mapea

`orders` en Convex solo guarda `total_tax` agregado (sin desglose por línea
ni dirección fiscal completa), así que **cada pedido se relee en vivo de la
Admin API de Shopify (GraphQL)** en el momento de facturar:

- Por línea: `taxLines { ratePercentage priceSet }` + `discountAllocations`
  (descuentos de código de pedido asignados a la línea) + `originalTotalSet`.
- Envío: `shippingLine.discountedPriceSet` + sus `taxLines`.
- La tienda opera con `taxesIncluded: true` → el precio sin IVA de cada línea
  es `bruto − descuentos − IVA de la línea`, exactamente los importes que
  Shopify cobró (no se recalcula nada, no hay drift de redondeo).

Mapeo tipo → tax key de Holded (`lib/holded/receipts.ts` → `taxKeyFor`):

| IVA aplicado por Shopify                                                 | Tax key Holded                                                           |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| 21 / 10 / 7,5 / 5 / 4 / 2 %                                              | `s_iva_21` / `s_iva_10` / `s_iva_75` / `s_iva_5` / `s_iva_4` / `s_iva_2` |
| 0 % con destino Canarias/Ceuta/Melilla (CP 35/38/51/52) o fuera de la UE | `s_iva_export` (exportación)                                             |
| 0 % resto                                                                | `s_iva_0`                                                                |
| Tipo desconocido o línea con varios tipos                                | **error** (revisión manual; mejor fallar que contabilizar mal)           |

**Verificación de totales**: el documento se crea en **borrador**, se relee de
Holded y se comparan `total` y `tax` con lo cobrado en Shopify (tolerancia
±0,02 €). Solo si cuadra se aprueba (lo que asigna número de serie); si no, el
borrador se **elimina** y el pedido queda en `error`. Verificado en vivo:
Holded redondea por línea igual que Shopify, los 22 históricos cuadraron
céntimo a céntimo (769,94 € / 133,54 € IVA).

## 3. Rectificativas (devoluciones)

Disparador principal: webhook **`refunds/create`** de Shopify (tiempo real).
Respaldo: reconciliación en cada sincronización de pedidos (por si el
webhook se pierde), que busca pedidos facturados con `total_refunded > 0`
cuyas rectificativas creadas no cubren aún lo devuelto.

Ambos caminos convergen en `issueCreditNotesForOrder(orderId)`
(`lib/holded/credit-notes.ts`):

1. Solo actúa si el pedido tiene ticket emitido (`order_invoices.status =
'created'`); si no, no hay nada que rectificar.
2. Relee **todos** los refunds del pedido de la Admin API (`refundLineItems`
   con `subtotalSet`/`totalTaxSet`, `refundShippingLines`, `totalRefundedSet`)
   y emite un abono por cada refund que falte — idempotente por `refund_id`,
   soporta varias devoluciones parciales del mismo pedido.
3. Importes: Shopify no documenta de forma estable si `subtotalSet` incluye el
   IVA en tiendas `taxesIncluded`, así que se prueban ambas interpretaciones y
   se usa la que cuadre con `totalRefundedSet`. Red final: si nada cuadra
   (ajustes manuales del refund) y el pedido tiene un único tipo de IVA, se
   emite el abono como línea única por el importe devuelto. Si tampoco es
   posible → `error` para revisión manual.
4. Mismo ciclo seguro que los tickets: borrador → verificación ±0,02 € →
   aprobar → registrar la salida de dinero en la tesorería "Shopify" con fecha
   del refund. La descripción referencia el ticket original ("Rectificativa
   del ticket T26xxxx — devolución pedido Shopify #1xxx") y las notas llevan
   `shopify_order_id` y `shopify_refund_id`.

No se envía email de la rectificativa (Shopify ya notifica el reembolso al
cliente); activarlo sería añadir la llamada `/credit-notes/{id}/send` análoga
a la de los tickets.

## 4. Arquitectura técnica

```
Shopify ──webhook refunds/create──► /api/webhooks/shopify ─► billing.requestCreditNotes
                                                               └─► jobs:creditNotes

Convex cada 10 min ─► jobs:store (pedidos y clientes) ─► jobs:holded
                                            ├─► invoiceNewOrders()           (tickets + email)
                                            └─► reconcileRefundCreditNotes() (abonos, respaldo del webhook)

Backfill histórico (manual): npx convex run --prod jobs:holdedBackfill '{"dry":true}'
                             (dry = vista previa sin tocar Holded; sin él, emite)
```

Todo corre en Convex (`convex/jobs.ts`, horarios en `convex/crons.ts`) y solo
con `JOBS_ENABLED=1`, que únicamente está puesta en producción.

Ficheros:

| Fichero                             | Qué hace                                                                                                                                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/holded/client.ts`              | Cliente API v2 de Holded (`https://api.holded.com/api/v2`, `Authorization: Bearer HOLDED_API_KEY`, 100 req/min). Respuestas numéricas en formato español ("29,82") → `parseEsNumber`                    |
| `lib/holded/receipts.ts`            | Relectura del pedido en Shopify, mapeo fiscal, contacto, tesorería, ciclo borrador→verificar→aprobar→cobrar→email; `invoiceNewOrders()` (cron), `backfillOldOrders()` / `previewOldOrders()` (backfill) |
| `lib/holded/credit-notes.ts`        | Ídem para rectificativas: `issueCreditNotesForOrder()`, `reconcileRefundCreditNotes()`                                                                                                                  |
| `lib/holded/document.ts`            | Emisión por pasos de un documento, guardando cada uno para poder retomarla                                                                                                                              |
| `convex/jobs.ts`                    | Tareas de Convex que lanzan todo lo anterior                                                                                                                                                            |
| `app/api/webhooks/shopify/route.ts` | Dispatcher de topics; `refunds/create` → pide el abono a Convex                                                                                                                                         |
| `shopify.app.toml`                  | Declaración del webhook (deploy con `shopify app deploy --allow-updates --no-build`)                                                                                                                    |

### Estado en Convex (idempotencia)

- **`order_invoices`** — una fila por pedido: `orderId`, `holdedId`, `step`
  (`draft`→`approved`→`paid`), `documentNumber`, `status`
  (`pending`→`created` | `skipped` | `error`), `error`, `total`, `tax`,
  `emailedAt`, `attempts` (máx. 3), `claimedUntil`.
- **`order_credit_notes`** — una fila por devolución (`refundId`), mismo ciclo.

Antes de tocar Holded se **reserva** la fila (`claimedUntil`, 15 min), así dos
ejecuciones a la vez no duplican documentos. Cada paso se guarda al terminar:
si algo se corta, el siguiente intento sigue por donde iba con el mismo
documento.

Sin cuota (429) o con Holded caído al leer, no se gastan intentos y se deja de
llamar a Holded: hasta la hora que indique su `Retry-After` (un día como mucho)
o, si no la da, una hora. La pausa se guarda en `sync_state`, clave
`holded_paused_until`; borrar esa fila la quita. El resto de fallos sí cuentan.

**Consumo:** 8 llamadas por ticket (9 si el cliente es nuevo en Holded) y 7–8
por rectificativa. Sin nada pendiente, ninguna.

### Separación backfill / automático

`HOLDED_AUTO_SINCE = "2026-08-06"` (`lib/holded/receipts.ts`): el cron solo
factura pedidos con `processed_at >=` esa fecha (con email); los anteriores
son del backfill (sin email). Así un redeploy nunca puede reenviar emails de
pedidos viejos.

## 5. Env vars

| Variable                 | Dónde                | Uso                                 |
| ------------------------ | -------------------- | ----------------------------------- |
| `HOLDED_API_KEY`         | Convex prod          | API v2 de Holded                    |
| `SHOPIFY_ADMIN_*`        | Convex prod y Vercel | relectura de pedidos/refunds        |
| `JOBS_ENABLED`           | Convex prod          | `1` enciende las tareas automáticas |
| `SHOPIFY_WEBHOOK_SECRET` | Vercel               | HMAC del webhook `refunds/create`   |

## 6. Operativa y resolución de problemas

- **Ver errores**: tablas `order_invoices` y `order_credit_notes` en el panel de
  Convex, filtrando `status` por `error` o `skipped`. `error` guarda el motivo;
  tras 3 intentos fallidos se deja de reintentar.
- **Reintentar un error**: corregir la causa y poner `attempts` a 0 en la fila;
  la siguiente ejecución (o el backfill si es histórico) lo recoge.
- **Re-ejecutar el backfill** (p. ej. tras añadir pedidos antiguos): ver §4.
- **Un pedido facturado y luego devuelto** genera rectificativa, no se borra
  el ticket. Un pedido devuelto **antes** de facturar queda `skipped` para
  siempre (decisión: no facturar ventas ya anuladas).
- **Documento a medias** (fila con `holdedId` pero sin `created`): se retoma
  solo con el mismo documento. Si agotó los intentos, revisarlo en Holded.

## 7. Limitaciones conocidas

- Rectificativa **sin email** al cliente (ver §3).
- Un refund con líneas a **varios tipos de IVA** cuyo desglose no cuadre con
  `totalRefundedSet` cae a `error` manual (imposible hoy: catálogo 100 % al
  21 %).
- No hay UI en /admin para esta tabla; la operativa es por SQL/Holded. (Idea
  futura: columna "Ticket" en /admin/orders enlazando al PDF.)
- Cambios de importes en Shopify posteriores a la facturación que **no** sean
  refunds (ediciones de pedido) no se detectan.
