import { domain } from "lib/shopify/storefront";

// El script de consentimiento de Shopify pregunta aquí, en nuestro propio
// dominio, si puede medir a este visitante y qué identificador de sesión le
// toca. Así las cookies de Shopify se guardan en la tienda y
// lib/shopify/index.ts puede pasárselas al carrito (docs/shopify-analitica.md).
const REQUEST_HEADERS = [
  "accept-language",
  "content-type",
  "origin",
  "referer",
  "sec-gpc",
  "user-agent",
  "x-shopify-uniquetoken",
  "x-shopify-visittoken",
];

const fail = (status: number) =>
  Response.json({ error: "Not available" }, { status });

export async function POST(request: Request) {
  const body = await request.text();
  // Solo el consentimiento: no es una puerta abierta a la Storefront API.
  if (!domain || body.length > 10_000 || !/\bconsentManagement\b/.test(body)) {
    return fail(400);
  }

  const headers = new Headers({
    "X-Shopify-Storefront-Access-Token":
      process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!,
    "Shopify-Storefront-Consent-Management": "1",
    "Sec-Shopify-Storefront-Origin": new URL(request.url).origin,
  });
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const cookies = shopifyCookies(request.headers.get("cookie"));
  if (cookies) headers.set("cookie", cookies);
  // Las normas de privacidad dependen del país del visitante. Sin su IP,
  // Shopify aplicaría las del servidor de Vercel.
  const ip = request.headers.get("x-real-ip");
  if (ip) headers.set("Shopify-Storefront-Buyer-IP", ip);
  else if (process.env.VERCEL) return fail(400);

  try {
    const upstream = await fetch(`${domain}/api/unstable/graphql.json`, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const response = new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store",
      },
    });
    for (const cookie of upstream.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }
    return response;
  } catch {
    return fail(502);
  }
}

function shopifyCookies(header: string | null) {
  return (header ?? "")
    .split(";")
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie.startsWith("_shopify_"))
    .join("; ");
}
