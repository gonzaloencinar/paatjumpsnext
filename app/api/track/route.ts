import { cookies } from "next/headers";
import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { IDENTITY_COOKIE } from "@/lib/crm/identity";
import { verifyIdentityToken } from "@/lib/email/tokens";
import { isLocale } from "@/lib/i18n/config";
import { getProduct } from "@/lib/shopify";

// Navegación de visitantes identificados (cookie pj_contact) para los flujos
// "vista de producto" y "abandono del sitio", y para guardar el idioma en el
// que navegan. Lo llama components/analytics/visit-tracker.tsx.
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  try {
    const email = verifyIdentityToken(
      (await cookies()).get(IDENTITY_COOKIE)?.value,
    );
    if (!email) return done;
    const body = (await request.json()) as {
      locale?: string;
      handle?: string | null;
    };
    if (!isLocale(body.locale)) return done;
    const product = body.handle
      ? await getProduct(String(body.handle).slice(0, 120), body.locale)
      : null;
    if (body.handle && !product) return done;
    await convexMutation(api.flows.onVisit, {
      email,
      locale: body.locale,
      productHandle: product?.handle ?? null,
    });
  } catch (error) {
    console.error("[track]", error);
  }
  return done;
}
