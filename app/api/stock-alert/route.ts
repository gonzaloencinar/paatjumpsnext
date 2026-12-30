import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { getProduct } from "@/lib/shopify";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "Avísame cuando vuelva" de una comba agotada. No suscribe a marketing: solo
// manda ese aviso (lib/flows/engine.ts → processStockAlerts).
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    handle?: unknown;
    locale?: unknown;
    website?: unknown; // honeypot
  } | null;
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });
  if (String(body.website ?? "") !== "") return NextResponse.json({ ok: true });

  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const rawLocale = String(body.locale ?? "");
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false }, { status: 422 });
  }

  try {
    const product = await getProduct(
      String(body.handle ?? "").slice(0, 120),
      locale,
    );
    if (!product) return NextResponse.json({ ok: false }, { status: 404 });
    await convexMutation(api.flows.requestStockAlert, {
      email,
      productHandle: product.handle,
      locale,
    });
  } catch (error) {
    console.error("[stock-alert]", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
