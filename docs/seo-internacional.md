# SEO internacional

Siete idiomas desde diciembre de 2026: ES, EN, IT, PT, FR, NL y DE.

## Cómo está montado

- **Una subcarpeta por idioma**, español en la raíz: `/`, `/en`, `/it`, `/pt`,
  `/fr`, `/nl`, `/de`. Las URLs que ya existían en ES y EN no cambian.
- **Slugs traducidos** en `lib/i18n/routes.ts` (`/it/corde-per-saltare/beaded`,
  `/de/produkte/pvc-springseil-schwarz`). Cambiar uno ya publicado exige una
  redirección 301.
- **hreflang** en cada página y en `sitemap.xml`, recíproco y con autorreferencia
  (`languageAlternates`). Van por idioma y no por país: `de` sirve a Alemania,
  Austria y Suiza.
- **`x-default` apunta al inglés**, que es lo que recibe quien habla un idioma que
  no tenemos.
- **Canonical propia** en cada idioma. El blog solo existe en español: su canonical
  es siempre `/blog/...` y no lleva hreflang.
- **Redirección automática** (`proxy.ts` + `lib/i18n/detect.ts`): solo desde URLs en
  español y solo a personas, nunca a bots. Orden: idioma guardado, país, navegador.
  Una URL con prefijo se sirve siempre tal cual.
- **Selector** con enlaces reales a la misma página en cada idioma, siempre en el
  HTML.

## Palabras clave por mercado

Google Ads vía DataForSEO, diciembre de 2026, búsquedas al mes en el país principal.

| Idioma | Término principal         |  Vol. | Segmentada                                       | PVC                      |
| ------ | ------------------------- | ----: | ------------------------------------------------ | ------------------------ |
| IT     | corda / corde per saltare | 3.600 | beaded rope 260 · con perline 20                 | corda per saltare pvc 10 |
| PT     | corda / cordas de saltar  |   480 | beaded rope 10 · «segmentada» sin datos          | sin datos                |
| FR     | corde / cordes à sauter   | 3.600 | corde à sauter perlée 320 · beaded rope 50       | corde à sauter pvc 40    |
| NL     | springtouw / springtouwen | 3.600 | beaded rope 90 · beaded jump rope 70 · kralen 50 | pvc springtouw 40        |
| DE     | springseil / springseile  | 9.900 | beaded rope 480 · perlen springseil 90           | pvc springseil 70        |

Con más volumen, para futuros contenidos: _springseil erwachsene_ 1.900,
_seilspringen_ 4.400, _saltare la corda_ 1.900, _touwtje springen_ 1.600,
_corda per saltare professionale_ 720.

## Contenido de Shopify

Productos, colecciones, colores, filtros y alt de las fotos se traducen en
`tools/i18n/translations.mjs` y se suben con:

```bash
node tools/i18n/sync-shopify.mjs --dry-run
node tools/i18n/sync-shopify.mjs
```

**Al crear un producto de un color nuevo:** añadir el color en `translations.mjs`,
en `COLOR_SLUG` (`lib/i18n/routes.ts`) y en `lib/search/colors.ts`, y pasar el
script. Hasta entonces la ficha sale en español en esos cinco idiomas.

**Todo producto nuevo** debe ir también a la colección `hidden-homepage-carousel`
(es manual). El listado general la usa para el filtro de color en esos cinco
idiomas; si le falta algún producto, el listado sale completo pero sin ese filtro.

Los textos de la interfaz están en `lib/i18n/dictionaries/`.
