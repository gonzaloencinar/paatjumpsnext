import type { FlowEmailId } from "@/convex/lib/flowDefs";

// Textos de un email. **negrita** y {tokens}: {code} código, {pct} porcentaje,
// {product} nombre de la comba.
export type EmailText = {
  subject: string;
  preheader: string;
  title: string;
  body: string[]; // párrafos
  after?: string[]; // párrafos tras los productos / el código
  cta?: string;
};

export type FlowCopy = {
  common: {
    tagline: string;
    units: string; // "ud."
    total: string;
    shipping: string; // condiciones de envío
    shippingFree: string; // el pedido ya llega al envío gratis
    returns: string;
    codeAuto: string; // el botón ya aplica el código
    beaded: string;
    beadedText: string;
    pvc: string;
    pvcText: string;
    reviewSubject: string; // asunto del email de respuesta con la opinión
    reason: string; // por qué recibe el email
    reasonStock: string;
    unsubscribe: string;
  };
  emails: Record<FlowEmailId, EmailText>;
};
