import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { verifyEmailToken } from "@/lib/email/tokens";
import {
  defaultLocale,
  isLocale,
  localePrefix,
  type Locale,
} from "@/lib/i18n/config";

// Baja en 1 clic (plan §11): GET desde el link del email (muestra página),
// POST para One-Click de Gmail/Yahoo (RFC 8058, cabecera List-Unsubscribe-Post).
// La supresión, el estado del contacto y el evento van en una sola mutation.

function emailFromRequest(request: Request): string | null {
  const url = new URL(request.url);
  const encoded = url.searchParams.get("e");
  const token = url.searchParams.get("t");
  if (!encoded || !token) return null;
  let email: string;
  try {
    email = Buffer.from(encoded, "base64url").toString("utf8").toLowerCase();
  } catch {
    return null;
  }
  return verifyEmailToken("unsub", email, token) ? email : null;
}

async function unsubscribe(email: string) {
  await convexMutation(api.contacts.unsubscribeByEmail, { email });
}

const COPY: Record<
  Locale,
  { title: string; body: string; back: string; invalid: string }
> = {
  es: {
    title: "Baja confirmada",
    body: "No volveremos a enviarte emails de marketing. Si cambias de idea, siempre puedes suscribirte otra vez en la tienda.",
    back: "Volver a paatjumps.com",
    invalid: "Enlace no válido.",
  },
  en: {
    title: "You're unsubscribed",
    body: "We won't send you any more marketing emails. If you change your mind, you can always sign up again in the shop.",
    back: "Back to paatjumps.com",
    invalid: "This link isn't valid.",
  },
  it: {
    title: "Disiscrizione confermata",
    body: "Non ti invieremo più email di marketing. Se cambi idea, puoi sempre iscriverti di nuovo dal negozio.",
    back: "Torna a paatjumps.com",
    invalid: "Link non valido.",
  },
  pt: {
    title: "Subscrição cancelada",
    body: "Não voltaremos a enviar-te emails de marketing. Se mudares de ideias, podes sempre inscrever-te outra vez na loja.",
    back: "Voltar a paatjumps.com",
    invalid: "Este link não é válido.",
  },
  fr: {
    title: "Désinscription confirmée",
    body: "Nous ne vous enverrons plus d'e-mails marketing. Si vous changez d'avis, vous pouvez toujours vous réinscrire sur la boutique.",
    back: "Retour à paatjumps.com",
    invalid: "Ce lien n'est pas valide.",
  },
  nl: {
    title: "Je bent afgemeld",
    body: "We sturen je geen marketingmails meer. Verander je van gedachten, dan kun je je altijd weer aanmelden in de shop.",
    back: "Terug naar paatjumps.com",
    invalid: "Deze link is niet geldig.",
  },
  de: {
    title: "Abmeldung bestätigt",
    body: "Wir schicken dir keine Marketing-E-Mails mehr. Wenn du es dir anders überlegst, kannst du dich im Shop jederzeit wieder anmelden.",
    back: "Zurück zu paatjumps.com",
    invalid: "Dieser Link ist nicht gültig.",
  },
};

const page = (locale: Locale) => `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${COPY[locale].title} · Paat Jumps</title>
</head>
<body style="margin:0;background:#0a0a0a;color:#fff;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box">
  <div style="max-width:420px;text-align:center">
    <p style="font-size:15px;font-weight:700;color:#ea580c;margin:0 0 12px">Paat Jumps</p>
    <h1 style="font-size:28px;margin:0 0 12px">${COPY[locale].title}</h1>
    <p style="line-height:1.6;margin:0 0 24px">${COPY[locale].body}</p>
    <a href="${localePrefix(locale) || "/"}" style="color:#fb923c;text-decoration:none;font-weight:600">← ${COPY[locale].back}</a>
  </div>
</body>
</html>`;

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("l") ?? "";
  const locale = isLocale(raw) ? raw : defaultLocale;
  const email = emailFromRequest(request);
  if (!email) {
    return new NextResponse(COPY[locale].invalid, {
      status: 400,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  await unsubscribe(email);
  return new NextResponse(page(locale), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function POST(request: Request) {
  const email = emailFromRequest(request);
  if (!email) return new NextResponse(null, { status: 400 });
  await unsubscribe(email);
  return new NextResponse(null, { status: 200 });
}
