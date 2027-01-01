import type { Locale } from "./config";

// Título de la política de privacidad. El texto viene de Shopify (Configuración
// → Políticas), ya traducido, pero allí el título es siempre "Privacy Policy".
export const privacyTitle: Record<Locale, string> = {
  es: "Política de privacidad",
  en: "Privacy policy",
  it: "Informativa sulla privacy",
  pt: "Política de privacidade",
  fr: "Politique de confidentialité",
  nl: "Privacybeleid",
  de: "Datenschutzerklärung",
};
