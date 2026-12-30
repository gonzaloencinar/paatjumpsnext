import { api } from "@/convex/_generated/api";
import { convexMutation } from "@/lib/convex/server";
import { transportSend, type EmailContent } from "./provider";
import { unsubscribeUrl } from "./tokens";

type CrmEmail = {
  to: string;
  subject: string;
  replyTo?: string;
  template: string;
  contactId?: string | null;
  campaignId?: string | null;
  flow?: string | null; // flujo automático (convex/lib/flowDefs.ts)
  flowEmail?: string | null;
  locale?: string | null;
  requested?: boolean; // lo ha pedido la persona: ignora la baja de marketing
  checkoutId?: number | null; // emails de recuperación → su carrito (/admin/carts)
  idempotencyKey?: string;
} & EmailContent;

// TODA salida de email pasa por aquí (plan §5/§11): el gate de suppressions
// y el registro 'queued' en email_sends van en una sola mutation Convex
// (transaccional), luego se envía por Resend con las cabeceras de baja
// RFC 8058 y se sella sent/failed. La usan las campañas y los
// flujos automáticos.
export async function sendCrmEmail(input: CrmEmail) {
  const email = input.to.trim().toLowerCase();

  const queued = await convexMutation(api.emails.createQueued, {
    email,
    template: input.template,
    subject: input.subject,
    contactId: input.contactId ?? null,
    campaignId: input.campaignId ?? null,
    flow: input.flow ?? null,
    flowEmail: input.flowEmail ?? null,
    locale: input.locale ?? null,
    requested: input.requested ?? false,
    checkoutId: input.checkoutId ?? null,
  });
  if (queued.status === "suppressed") return { skipped: "suppressed" as const };

  const unsubscribe = unsubscribeUrl(email, input.locale ?? undefined);

  try {
    const { providerMessageId } = await transportSend({
      to: email,
      subject: input.subject,
      ...("html" in input
        ? { html: input.html, text: input.text }
        : { react: input.react }),
      replyTo: input.replyTo,
      idempotencyKey: input.idempotencyKey ?? queued.id,
      headers: {
        "List-Unsubscribe": `<${unsubscribe}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });

    // markSent registra también el evento email_sent del contacto vinculado
    await convexMutation(api.emails.markSent, {
      id: queued.id,
      providerMessageId,
    });

    return { sent: true as const, emailSendId: queued.id };
  } catch (error) {
    await convexMutation(api.emails.markFailed, { id: queued.id });
    throw error;
  }
}
