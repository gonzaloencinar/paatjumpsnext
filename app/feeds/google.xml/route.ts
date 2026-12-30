import { reviewFamily } from "@/convex/lib/reviewDefs";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { homePath, productPath } from "@/lib/i18n/routes";
import { feedError, feedItemId, xmlResponse, xmlTag } from "@/lib/merchant";
import { shippingZone } from "@/lib/shipping";
import { getProducts } from "@/lib/shopify";
import type { Product } from "@/lib/shopify/types";
import { baseUrl } from "@/lib/utils";
import type { NextRequest } from "next/server";

// Productos para Google Merchant Center, un archivo por idioma:
// /feeds/google.xml?lang=es|en|it|pt|fr|nl|de. Ver docs/merchant-center.md.

const BRAND = "Paat Jumps";
// Artículos deportivos > Ejercicio y fitness > Cardio > Combas
const GOOGLE_CATEGORY = "2614";

// Países de cada idioma: toda la Unión Europea, cada país una sola vez. Los que
// no tienen su idioma en la tienda, o tienen varios, van en inglés. Google
// enseña el artículo donde tiene envío, así que cada archivo solo lleva los
// suyos. Debe coincidir con las fuentes de datos de Merchant Center.
const COUNTRIES: Record<Locale, string[]> = {
  es: ["ES"],
  pt: ["PT"],
  fr: ["FR"],
  it: ["IT"],
  de: ["DE", "AT"],
  nl: ["NL"],
  en: "BE LU IE SE DK FI PL CZ SK HU RO BG GR HR SI EE LV LT CY MT".split(" "),
};

function shipping(price: number, locale: Locale) {
  return COUNTRIES[locale].map((country) => {
    const zone = shippingZone(country, null)!;
    const cost = price >= zone.threshold ? 0 : zone.estimated;
    return `<g:shipping>${xmlTag("g:country", country)}${xmlTag("g:price", `${cost.toFixed(2)} EUR`)}</g:shipping>`;
  });
}

function items(product: Product, locale: Locale) {
  const images = product.images.map((image) => image.url);
  const main = product.featuredImage?.url ?? images[0];
  if (!main) return [];
  // La descripción en texto plano pega el final de cada punto con el siguiente.
  const description = product.descriptionHtml
    .replace(/<\/(p|li|ul|h\d)>|<br\s*\/?>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s*\n\s*/g, "\n")
    .trim();

  return product.variants.map((variant) => {
    const price = Number(variant.price.amount);
    return [
      "<item>",
      xmlTag("g:id", feedItemId(product.id, variant.id)),
      // Los colores de un mismo modelo salen agrupados.
      xmlTag("g:item_group_id", reviewFamily(product.handle)),
      xmlTag("g:title", `${product.title} - ${BRAND}`.slice(0, 150)),
      xmlTag("g:description", (description || product.title).slice(0, 5000)),
      xmlTag("g:link", `${baseUrl}${productPath(locale, product.handle)}`),
      xmlTag("g:image_link", main),
      ...images
        .filter((url) => url !== main)
        .slice(0, 10)
        .map((url) => xmlTag("g:additional_image_link", url)),
      xmlTag(
        "g:availability",
        variant.availableForSale ? "in_stock" : "out_of_stock",
      ),
      xmlTag("g:price", `${price.toFixed(2)} ${variant.price.currencyCode}`),
      xmlTag("g:brand", BRAND),
      // Las combas no tienen código de barras.
      xmlTag("g:identifier_exists", "no"),
      xmlTag("g:condition", "new"),
      xmlTag("g:color", product.color?.value),
      xmlTag("g:google_product_category", GOOGLE_CATEGORY),
      // Para separar campañas por modelo.
      xmlTag("g:custom_label_0", reviewFamily(product.handle)),
      ...shipping(price, locale),
      "</item>",
    ]
      .filter(Boolean)
      .join("\n");
  });
}

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("lang") ?? defaultLocale;
  if (!isLocale(locale))
    return new Response("Idioma desconocido", { status: 404 });
  try {
    const products = await getProducts({ sortKey: "BEST_SELLING", locale });
    if (!products.length) throw new Error("Shopify no devuelve productos");
    return xmlResponse(
      [
        '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
        "<channel>",
        xmlTag("title", `${BRAND} (${locale})`),
        xmlTag("link", `${baseUrl}${homePath(locale)}`),
        xmlTag("description", `Productos de ${BRAND} (${locale})`),
        ...products.flatMap((product) => items(product, locale)),
        "</channel>",
        "</rss>",
      ].join("\n"),
    );
  } catch (error) {
    return feedError("productos", error);
  }
}
