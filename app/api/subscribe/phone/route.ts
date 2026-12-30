import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { IDENTITY_COOKIE } from "@/lib/crm/identity";
import { verifyIdentityToken } from "@/lib/email/tokens";
import { COUNTRY_COOKIE, defaultLocale, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { normalizePhone } from "@/lib/phone";

// Segundo paso del pop-up: teléfono opcional. El email ya se guardó en el
// primero; a quién pertenece el teléfono lo dice la cookie firmada del alta,
// nunca el cuerpo de la petición.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    phone?: unknown;
    locale?: unknown;
  } | null;
  const rawLocale = String(body?.locale ?? "");
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;

  const cookieStore = await cookies();
  const phone = normalizePhone(
    String(body?.phone ?? ""),
    request.headers.get("x-vercel-ip-country") ??
      cookieStore.get(COUNTRY_COOKIE)?.value,
    locale,
  );
  if (!phone) {
    return NextResponse.json(
      { ok: false, error: "invalid_phone" },
      { status: 422 },
    );
  }

  const email = verifyIdentityToken(cookieStore.get(IDENTITY_COOKIE)?.value);
  // Sin cookie (email suprimido: el alta fingió éxito) se sigue fingiendo.
  if (!email) return NextResponse.json({ ok: true });

  try {
    await convexMutation(api.contacts.setPhone, {
      email,
      phone,
      consentText: getDictionary(locale).popup.phoneLegal,
    });
  } catch (error) {
    console.error("subscribe/phone", error);
    return NextResponse.json(
      { ok: false, error: "server_error" },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
