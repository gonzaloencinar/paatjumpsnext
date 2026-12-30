// Lo que comparten los dos archivos que lee Google Merchant Center
// (docs/merchant-center.md): productos y reseñas.

const numericId = (gid: string) => gid.split("/").pop() ?? gid;

// Id del artículo, el mismo en todos los idiomas y en las reseñas: es lo que
// une cada reseña con su comba. No cambiarlo, o Google lo trata como un
// producto nuevo. Es el formato de la app de Google de Shopify.
export function feedItemId(productGid: string, variantGid: string) {
  return `shopify_ES_${numericId(productGid)}_${numericId(variantGid)}`;
}

// <nombre>texto</nombre> con el texto escapado, o nada si no hay texto.
export function xmlTag(name: string, value: string | null | undefined) {
  if (!value) return "";
  const text = value
    // Caracteres de control que invalidan el XML.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<${name}>${text}</${name}>`;
}

export function xmlResponse(body: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=600",
      "X-Robots-Tag": "noindex",
    },
  });
}

// Si Shopify o Convex fallan: Google conserva lo último que leyó. Un archivo
// vacío, en cambio, borraría los productos o las reseñas.
export function feedError(feed: string, error: unknown) {
  console.error(`[merchant] ${feed}`, error);
  return new Response("Feed no disponible", {
    status: 503,
    headers: { "Retry-After": "600", "Cache-Control": "no-store" },
  });
}
