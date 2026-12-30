import { CRM } from "@/lib/crm/config";
import { signEmailToken, verifyEmailToken } from "@/lib/email/tokens";
import { localePrefix, type Locale } from "@/lib/i18n/config";

// Enlace del email para escribir las reseñas de un pedido. La firma es la
// prueba de compra: sin ella no se puede opinar.

export function reviewUrl(orderId: number, locale: Locale) {
  const token = `${orderId}.${signEmailToken("review", String(orderId))}`;
  return `${CRM.baseUrl}${localePrefix(locale)}/resenas?t=${token}`;
}

// Token del enlace → id del pedido, o null si falta o la firma no es válida.
export function verifyReviewToken(token: string | null | undefined) {
  const [id, signature] = (token ?? "").split(".");
  if (!id || !/^\d{1,16}$/.test(id)) return null;
  return verifyEmailToken("review", id, signature) ? Number(id) : null;
}
