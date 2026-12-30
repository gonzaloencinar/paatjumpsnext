import type { FlowEmailId } from "@/convex/lib/flowDefs";
import { fill } from "@/lib/i18n/fill";
import { localeTag, type Locale } from "@/lib/i18n/config";
import {
  COL_BEADED,
  COL_PVC,
  browsePath,
  categoryPath,
  homePath,
} from "@/lib/i18n/routes";
import { ES_MAINLAND_THRESHOLD, HIGH_THRESHOLD } from "@/lib/shipping";
import { FLOW_COPY } from "./copy";

// Monta el HTML y el texto plano de un email de los flujos. Módulo puro (sin
// red): los datos llegan resueltos desde lib/flows/engine.ts y la vista previa
// del admin lo usa con datos de ejemplo. HTML de email: tablas y estilos
// inline, que es lo único que respetan todos los clientes.

export const REPLY_TO = "contacto@paatjumps.com";

export type EmailItem = {
  title: string;
  image: string | null;
  url: string | null; // ruta o URL de la tienda
  quantity?: number;
  price: number | null; // € por línea
  currency?: string;
};

export type EmailData = {
  baseUrl: string;
  offer: { code: string; percentage: number } | null;
  items: EmailItem[]; // carrito, comba vista o pedido
  total: { amount: number; currency: string } | null;
  products: EmailItem[]; // más vendidas
  families: { beaded: string | null; pvc: string | null }; // fotos
  actionUrl: string | null; // recuperar el checkout / ver la comba / opinar
  unsubscribeUrl: string;
  tagUrl: (url: string) => string; // UTM + identidad en los enlaces a la tienda
};

type Block =
  | "hero"
  | "code"
  | "items"
  | "cart"
  | "products"
  | "families"
  | "shipping";

// Qué lleva cada email además de su texto, y adónde va el botón.
const LAYOUT: Record<
  FlowEmailId,
  {
    blocks: Block[];
    to: "shop" | "home" | "action" | "none";
    plain?: true;
  }
> = {
  welcome_1: { blocks: ["hero", "code"], to: "shop" },
  welcome_1b: { blocks: ["hero", "code"], to: "shop" },
  welcome_2: { blocks: ["products"], to: "shop" },
  welcome_3: { blocks: ["hero"], to: "shop" },
  welcome_4: { blocks: [], to: "shop" },
  welcome_5: { blocks: ["families", "code"], to: "shop" },
  welcome_6: { blocks: [], to: "shop" },
  welcome_7: { blocks: ["code"], to: "shop" },
  welcome_resend: { blocks: ["code"], to: "shop" },
  checkout_1: { blocks: ["cart", "shipping"], to: "action" },
  checkout_2: { blocks: ["cart", "shipping"], to: "action" },
  checkout_3: { blocks: ["cart", "shipping"], to: "action" },
  checkout_4a: { blocks: ["code", "cart", "shipping"], to: "action" },
  checkout_4b: { blocks: ["cart"], to: "action" },
  checkout_5: { blocks: ["code", "cart", "shipping"], to: "action" },
  cart_1: { blocks: ["cart", "shipping"], to: "action" },
  cart_2: { blocks: ["cart", "shipping"], to: "action" },
  cart_3a: { blocks: ["code", "cart", "shipping"], to: "action" },
  cart_3b: { blocks: ["cart"], to: "action" },
  browse_1: { blocks: ["items", "shipping"], to: "action" },
  browse_2: { blocks: ["items"], to: "action" },
  site_1: { blocks: ["families"], to: "shop" },
  post_1a: { blocks: ["hero"], to: "home" },
  post_1b: { blocks: ["hero"], to: "home" },
  post_2: { blocks: [], to: "none" },
  post_3: { blocks: ["families"], to: "shop" },
  review_1: { blocks: ["items"], to: "action" },
  review_2: { blocks: ["items"], to: "action" },
  winback_1: { blocks: ["products"], to: "shop" },
  winback_2: { blocks: ["families"], to: "shop" },
  winback_3: { blocks: [], to: "none", plain: true },
  back_in_stock: { blocks: ["items"], to: "action" },
};

export function usesCode(email: FlowEmailId): boolean {
  const { subject, preheader, body, after } = FLOW_COPY.es.emails[email];
  return (
    LAYOUT[email].blocks.includes("code") ||
    [subject, preheader, ...body, ...(after ?? [])].some((text) =>
      /\{(code|pct)\}/.test(text),
    )
  );
}

export function usesCatalog(email: FlowEmailId): boolean {
  return LAYOUT[email].blocks.some((b) => b === "products" || b === "families");
}

const FONT =
  "'Inter Tight',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const ORANGE = "#ea580c";
const TEXT = "#d9d7d6"; // blanco al 85% sobre la tarjeta (Outlook no lee rgba)
const FAINT = "#a5a2a1";

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// **negrita** y saltos de línea; el resto, escapado.
const inline = (text: string) =>
  escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#ffffff;">$1</strong>')
    .replace(/\n/g, "<br />");

const plainText = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1");

// Las fotos de Shopify son PNG de varios MB: su CDN las sirve en JPG y a medida.
function sized(url: string, width: number) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "cdn.shopify.com") {
      parsed.searchParams.set("width", String(width));
      parsed.searchParams.set("format", "jpg");
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export function renderFlowEmail(
  email: FlowEmailId,
  locale: Locale,
  data: EmailData,
): { subject: string; html: string; text: string } {
  const { common, emails } = FLOW_COPY[locale];
  const copy = emails[email];
  const layout = LAYOUT[email];

  const tokens = {
    code: data.offer?.code ?? "",
    pct: data.offer?.percentage ?? "",
    product: data.items[0]?.title ?? "",
  };
  const t = (text: string) => fill(text, tokens);
  const money = (amount: number, currency = "EUR") =>
    new Intl.NumberFormat(localeTag(locale), {
      style: "currency",
      currency,
    }).format(amount);

  // Los enlaces a la tienda llevan el código: lo aplica solo al aterrizar.
  const withCode = usesCode(email) && data.offer ? data.offer.code : null;
  const store = (path: string) => {
    const url = new URL(path, data.baseUrl);
    if (withCode) url.searchParams.set("code", withCode);
    return data.tagUrl(url.toString());
  };
  const shopUrl = store(browsePath(locale));
  const ctaUrl = {
    shop: shopUrl,
    home: store(homePath(locale)),
    action: data.actionUrl ? data.tagUrl(data.actionUrl) : shopUrl,
    none: null,
  }[layout.to];

  const P = `margin:0 0 16px;font-size:16px;line-height:1.6;color:${TEXT};`;
  const html: string[] = [];
  const text: string[] = [];

  const paragraph = (value: string) => {
    html.push(`<p style="${P}">${inline(t(value))}</p>`);
    text.push(plainText(t(value)));
  };

  if (layout.blocks.includes("hero")) {
    html.push(
      `<a href="${escapeHtml(shopUrl)}"><img src="${escapeHtml(new URL("/email/paat.jpg", data.baseUrl).toString())}" width="520" alt="Paat Jumps" style="display:block;width:100%;height:auto;border:0;border-radius:14px;margin:0 0 28px;" /></a>`,
    );
  }

  html.push(
    `<h1 style="margin:0 0 16px;font-size:30px;line-height:1.1;letter-spacing:-0.03em;font-weight:600;color:#ffffff;">${escapeHtml(t(copy.title))}</h1>`,
  );
  text.push(t(copy.title).toUpperCase());
  copy.body.forEach(paragraph);

  if (layout.blocks.includes("families")) {
    const families = [
      [COL_BEADED, common.beaded, common.beadedText, data.families.beaded],
      [COL_PVC, common.pvc, common.pvcText, data.families.pvc],
    ] as const;
    const cells = families.map(([handle, name, description, image]) => {
      const url = store(categoryPath(locale, handle));
      text.push(`${name}: ${description}\n${url}`);
      return `<td width="50%" valign="top" style="padding:0 6px 20px;"><a href="${escapeHtml(url)}" style="text-decoration:none;color:#ffffff;">${
        image
          ? `<img src="${escapeHtml(sized(image, 520))}" width="248" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:12px;" />`
          : ""
      }<span style="display:block;margin-top:12px;font-size:16px;font-weight:600;color:#ffffff;">${escapeHtml(name)}</span><span style="display:block;margin-top:4px;font-size:14px;line-height:1.45;color:${TEXT};">${escapeHtml(description)}</span></a></td>`;
    });
    html.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;"><tr>${cells.join("")}</tr></table>`,
    );
  }

  if (layout.blocks.includes("products")) {
    const cells = data.products.slice(0, 4).map((product) => {
      const price =
        product.price !== null ? money(product.price, product.currency) : "";
      const url = product.url ? store(product.url) : shopUrl;
      text.push(`${product.title} ${price}\n${url}`);
      return `<td width="50%" valign="top" style="padding:0 6px 20px;"><a href="${escapeHtml(url)}" style="text-decoration:none;color:#ffffff;">${
        product.image
          ? `<img src="${escapeHtml(sized(product.image, 520))}" width="248" alt="${escapeHtml(product.title)}" style="display:block;width:100%;height:auto;border:0;border-radius:12px;" />`
          : ""
      }<span style="display:block;margin-top:10px;font-size:15px;line-height:1.35;font-weight:600;color:#ffffff;">${escapeHtml(product.title)}</span><span style="display:block;margin-top:4px;font-size:15px;color:${TEXT};">${price}</span></a></td>`;
    });
    const rows: string[] = [];
    for (let i = 0; i < cells.length; i += 2) {
      rows.push(
        `<tr>${cells[i]}${cells[i + 1] ?? '<td width="50%"></td>'}</tr>`,
      );
    }
    if (rows.length > 0) {
      html.push(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;">${rows.join("")}</table>`,
      );
    }
  }

  if (layout.blocks.includes("code") && data.offer) {
    html.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 14px;"><tr><td align="center" style="padding:20px 16px;border:2px dashed ${ORANGE};border-radius:14px;font-size:26px;font-weight:700;letter-spacing:0.08em;color:#ffffff;">${escapeHtml(data.offer.code)}</td></tr></table>`,
      `<p style="margin:0 0 20px;font-size:14px;line-height:1.55;color:${FAINT};">${escapeHtml(common.codeAuto)}</p>`,
    );
    text.push(data.offer.code, common.codeAuto);
  }

  if (layout.blocks.includes("cart") || layout.blocks.includes("items")) {
    // En los de reseñas, cada comba lleva sus estrellas al formulario.
    const stars = email.startsWith("review")
      ? `<br /><span style="font-size:24px;line-height:1.4;letter-spacing:3px;color:#fb923c;">★★★★★</span>`
      : "";
    const rows = data.items.slice(0, 8).map((item) => {
      const detail = [
        item.quantity ? `${item.quantity} ${common.units}` : null,
        item.price !== null ? money(item.price, item.currency) : null,
      ]
        .filter(Boolean)
        .join(" · ");
      text.push(`- ${item.title}${detail ? ` (${detail})` : ""}`);
      const link = item.url ? store(item.url) : ctaUrl;
      const wrap = (inner: string) =>
        link
          ? `<a href="${escapeHtml(link)}" style="text-decoration:none;color:#ffffff;">${inner}</a>`
          : inner;
      return `<tr>${
        item.image
          ? `<td width="112" valign="middle" style="padding:0 16px 14px 0;">${wrap(`<img src="${escapeHtml(sized(item.image, 260))}" width="96" alt="" style="display:block;width:96px;height:auto;border:0;border-radius:10px;" />`)}</td>`
          : ""
      }<td valign="middle" ${item.image ? "" : 'colspan="2" '}style="padding:0 0 14px;font-size:16px;line-height:1.4;color:#ffffff;">${wrap(`<strong style="font-weight:600;color:#ffffff;">${escapeHtml(item.title)}</strong>${stars}`)}${detail ? `<br /><span style="font-size:15px;color:${TEXT};">${escapeHtml(detail)}</span>` : ""}</td></tr>`;
    });
    if (rows.length > 0) {
      html.push(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 4px;">${rows.join("")}</table>`,
      );
    }
    if (layout.blocks.includes("cart") && data.total) {
      const line = `${common.total}: ${money(data.total.amount, data.total.currency)}`;
      html.push(
        `<p style="margin:0 0 16px;padding:14px 0 0;border-top:1px solid #3a3735;font-size:16px;font-weight:600;color:#ffffff;">${escapeHtml(line)}</p>`,
      );
      text.push(line);
    }
  }

  if (layout.blocks.includes("shipping")) {
    // El umbral se mira sobre lo que pagará de verdad: con el código aplicado
    // puede quedarse por debajo.
    const total = data.total
      ? data.total.amount *
        (1 - (withCode ? (data.offer?.percentage ?? 0) : 0) / 100)
      : 0;
    const threshold = locale === "es" ? ES_MAINLAND_THRESHOLD : HIGH_THRESHOLD;
    const line = total >= threshold ? common.shippingFree : common.shipping;
    const value = email === "browse_1" ? `${line} ${common.returns}` : line;
    html.push(
      `<p style="margin:0 0 20px;font-size:14px;line-height:1.55;color:${FAINT};">${escapeHtml(value)}</p>`,
    );
    text.push(value);
  }

  const button =
    copy.cta && ctaUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 26px;"><tr><td bgcolor="${ORANGE}" style="border-radius:999px;"><a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:15px 30px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">${escapeHtml(t(copy.cta))}</a></td></tr></table>`
      : "";
  html.push(button);
  if (copy.cta && ctaUrl) text.push(`${t(copy.cta)}: ${ctaUrl}`);
  (copy.after ?? []).forEach(paragraph);

  const reason = email === "back_in_stock" ? common.reasonStock : common.reason;
  text.push("--", reason, `${common.unsubscribe}: ${data.unsubscribeUrl}`);

  const preheader = escapeHtml(t(copy.preheader));
  const card = layout.plain
    ? `padding:36px 32px;`
    : `padding:28px 28px 20px;background-color:#1b1817;border-radius:20px;`;
  const header = layout.plain
    ? ""
    : `<tr><td align="center" style="padding:8px 0 24px;"><a href="${escapeHtml(store(homePath(locale)))}" style="text-decoration:none;"><img src="${escapeHtml(new URL("/email/logo.png", data.baseUrl).toString())}" width="150" height="36" alt="Paat Jumps" style="display:block;border:0;color:#ffffff;font-size:20px;font-weight:700;" /></a></td></tr>`;

  return {
    subject: t(copy.subject),
    text: text.join("\n\n"),
    html: `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>${escapeHtml(t(copy.subject))}</title>
</head>
<body style="margin:0;padding:0;background-color:#080706;font-family:${FONT};">
<div style="display:none;overflow:hidden;max-height:0;max-width:0;opacity:0;line-height:1px;">${preheader}${"&nbsp;&zwnj;".repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#080706" style="background-color:#080706;font-family:${FONT};">
<tr><td align="center" style="padding:28px 12px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:576px;">
${header}
<tr><td style="${card}">
${html.filter(Boolean).join("\n")}
</td></tr>
<tr><td align="center" style="padding:24px 20px 0;font-size:13px;line-height:1.6;color:${FAINT};">
Paat Jumps · ${escapeHtml(common.tagline)}<br />
${escapeHtml(reason)}<br />
<a href="${escapeHtml(data.unsubscribeUrl)}" style="color:${FAINT};text-decoration:underline;">${escapeHtml(common.unsubscribe)}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`,
  };
}
