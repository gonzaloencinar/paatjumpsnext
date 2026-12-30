# Google Merchant Center

La web genera dos archivos que Google lee solo. No hay que subir nada a mano.

| Archivo   | Dirección                                            |
| --------- | ---------------------------------------------------- |
| Productos | `https://www.paatjumps.com/feeds/google.xml?lang=es` |
| Reseñas   | `https://www.paatjumps.com/feeds/google-reviews.xml` |

## Productos

Uno por idioma (`?lang=es|en|it|pt|fr|nl|de`), con los textos y enlaces de ese idioma y el mismo id de artículo en todos. Título, descripción, fotos, precio y disponibilidad salen de Shopify.

- Los colores de un modelo van agrupados (`item_group_id`), y `custom_label_0` separa PVC y segmentada para las campañas.
- El envío sale de `lib/shipping.ts` (España y resto de la UE) y manda sobre el configurado en Merchant Center. Reino Unido no va hasta que exista su mercado en Shopify.
- Google no admite tarifas por región en España: Canarias, Ceuta y Melilla no se distinguen.
- Las combas no tienen código de barras (`identifier_exists: no`). Si algún día lo tienen, hay que añadir `gtin`.
- El descuento automático de una campaña (`lib/sale.ts`) no sale: el archivo lleva el precio normal, igual que los datos de la ficha.

## Reseñas

Todas las publicadas, con su texto original. Cada una va una sola vez, enlazada a todos los colores de su modelo. Las ocultas en `/admin/reviews` no salen y Google las borra. Sin reseñas, el archivo es válido pero no lleva ninguna.

Google pide al menos 50 reseñas para entrar en el programa «Valoraciones de productos» y leer el archivo al menos una vez al mes.

Si Shopify o Convex fallan, los dos responden 503 en vez de un archivo vacío, que borraría los datos en Google.
