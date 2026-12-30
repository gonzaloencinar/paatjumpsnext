# Reseñas de producto

Reseñas con compra verificada, adaptadas de las de By City.

1. El flujo «Reseñas» (`docs/email-flujos.md`) escribe 14 días después del pedido, si ya consta como enviado, y recuerda a los 5 días a quien no ha opinado.
2. El enlace, `/resenas?t=<pedido>.<firma>`, es la prueba de compra (`lib/reviews/link.ts`). Permite puntuar cada comba del pedido y corregir la reseña más tarde.
3. La reseña se publica al momento y llega un aviso a contacto@paatjumps.com. En `/admin/reviews` se puede ocultar.
4. `convex/reviewTranslations.ts` la traduce a los siete idiomas con IA. La ficha la enseña en el idioma de la página, con el original a un clic. Los datos para Google (JSON-LD) llevan siempre el texto original.

Las reseñas se comparten entre los colores del mismo modelo (`reviewFamily`). Sin ninguna, la ficha no enseña nada.

## Traducción

Usa `openai/gpt-6-luna` por OpenRouter (se cambia con `REVIEW_TRANSLATION_MODEL`). Solo se le manda el título y el texto. Necesita `OPENROUTER_API_KEY` en el deployment de Convex; sin ella, la reseña se ve en su idioma original.

Traducir las que falten: `npx convex run --prod reviewTranslations:translateMissing`
