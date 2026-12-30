import { cookies } from "next/headers";
import { after, NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { IDENTITY_COOKIE, IDENTITY_MAX_AGE } from "@/lib/crm/identity";
import { identityToken } from "@/lib/email/tokens";
import { processFlows } from "@/lib/flows/engine";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Alta desde el pop-up del 10% (primer paso; el teléfono va aparte en
// ./phone). Single opt-in: el contacto entra en el flujo de bienvenida y su
// primer email, con el código, sale en el momento. El rate limit por IP, el
// check de supresión y el upsert del contacto van en una sola mutation.
export async function POST(request: Request) {
  let body: {
    email?: unknown;
    locale?: unknown;
    website?: unknown; // honeypot
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "bad_request" },
      { status: 400 },
    );
  }

  // Honeypot: los bots lo rellenan → fingir éxito y no hacer nada.
  if (String(body.website ?? "") !== "") {
    return NextResponse.json({ ok: true });
  }

  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json(
      { ok: false, error: "invalid_email" },
      { status: 422 },
    );
  }
  const rawLocale = String(body.locale ?? "");
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;

  const ip =
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() ||
    null;

  let contactId: string;
  try {
    const result = await convexMutation(api.contacts.subscribe, {
      email,
      firstName: null,
      ip,
      locale,
      source: "popup",
      consentText: getDictionary(locale).popup.legal,
    });
    // Rate limit blando: máx. 5 altas/hora por IP (+ honeypot + email unique).
    if (result.status === "rate_limited") {
      return NextResponse.json(
        { ok: false, error: "rate_limited" },
        { status: 429 },
      );
    }
    // Suprimidos: éxito silencioso (no revelar que la dirección está en la lista).
    if (result.status === "suppressed") {
      return NextResponse.json({ ok: true });
    }
    contactId = result.contactId;
    await convexMutation(api.flows.onSignup, {
      contactId,
      isNew: result.isNewSignup,
    });
  } catch (error) {
    console.error("subscribe: fallo en el alta", error);
    return NextResponse.json(
      { ok: false, error: "server_error" },
      { status: 500 },
    );
  }

  // El código sale ya, sin esperar al cron (que reintenta si esto falla).
  after(async () => {
    try {
      await processFlows(1, contactId);
    } catch (error) {
      console.error("subscribe: fallo enviando la bienvenida", error);
    }
  });

  // Quien se suscribe queda identificado en este navegador: habilita los
  // flujos de carrito, producto y navegación (lib/crm/identity.ts).
  (await cookies()).set(IDENTITY_COOKIE, identityToken(email), {
    maxAge: IDENTITY_MAX_AGE,
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return NextResponse.json({ ok: true });
}
