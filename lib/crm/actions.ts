"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mergeName } from "@/lib/crm/campaign-engine";
import { isQuietHour, madridLocalToUtc } from "@/lib/crm/schedule";
import {
  countSegmentAudience,
  describeFacets,
  materializeCampaignAudience,
  parseFacets,
  sanitizeContactIds,
  type SegmentFacets,
} from "@/lib/crm/segments";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { sendCrmEmail } from "@/lib/email/send";
import { CampaignEmail } from "@/lib/email/templates/campaign";
import { unsubscribeUrl } from "@/lib/email/tokens";
import { api } from "@/convex/_generated/api";
import { convexMutation, convexQuery } from "@/lib/convex/server";

// Server actions del admin. El gate de sesión es Convex Auth (requireAdmin);
// los DATOS viven en Convex — las mutations llevan las guardas de estado y
// las unicidades dentro de la transacción, y aquí queda la validación de
// formularios y el mapeo a mensajes en castellano.

export type ActionState = {
  error?: string;
  ok?: boolean;
  message?: string;
} | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Gate de todas las mutaciones: sesión de Convex Auth + allowlist admin_users. */
export async function requireAdmin() {
  const token = await convexAuthNextjsToken();
  if (!token) redirect("/admin/login");
  const isAdmin = await fetchQuery(api.admins.isAdmin, {}, { token });
  if (!isAdmin) throw new Error("No autorizado");
  return token;
}

// ─────────────────────────── Contactos ───────────────────────────

export async function addContact(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const firstName = String(formData.get("first_name") ?? "").trim();

  if (!EMAIL_RE.test(email)) return { error: "Email no válido." };

  let result;
  try {
    result = await convexMutation(api.contacts.create, {
      email,
      firstName: firstName || null,
      source: "manual",
      consentText: "Alta manual desde el CRM",
    });
  } catch {
    return { error: "No se pudo crear el contacto." };
  }
  if (result.status === "suppressed") {
    return {
      error: "Ese email está en la lista de supresión. Quítalo de ahí primero.",
    };
  }
  if (result.status === "exists") {
    return { error: "Ese contacto ya existe." };
  }

  revalidatePath("/admin/contacts");
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateContact(
  contactId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const firstName = String(formData.get("first_name") ?? "").trim();
  if (!EMAIL_RE.test(email)) return { error: "Email no válido." };

  let result;
  try {
    result = await convexMutation(api.contacts.update, {
      id: contactId,
      email,
      firstName: firstName || null,
    });
  } catch {
    return { error: "No se pudo guardar el contacto." };
  }
  if (result.status === "not_found") return { error: "El contacto no existe." };
  if (result.status === "duplicate") {
    return { error: "Ya hay otro contacto con ese email." };
  }

  revalidatePath(`/admin/contacts/${contactId}`);
  revalidatePath("/admin/contacts");
  return { ok: true };
}

export async function deleteContact(contactId: string): Promise<ActionState> {
  await requireAdmin();
  // El histórico de negocio sobrevive desvinculado (pedidos, checkouts,
  // códigos, emails); events, inscripciones y campaign_recipients caen con
  // él. La supresión (si existe) se conserva: borrar el contacto no debe
  // rehabilitar envíos a ese email. Todo dentro de la mutation.
  let result;
  try {
    result = await convexMutation(api.contacts.remove, { id: contactId });
  } catch {
    return { error: "No se pudo eliminar el contacto." };
  }
  if (result.status === "not_found") return { error: "El contacto no existe." };

  revalidatePath("/admin/contacts");
  revalidatePath("/admin");
  return { ok: true };
}

export async function setContactStatus(
  contactId: string,
  status: "subscribed" | "unsubscribed",
) {
  await requireAdmin();
  await convexMutation(api.contacts.setStatus, { id: contactId, status });
  revalidatePath(`/admin/contacts/${contactId}`);
  revalidatePath("/admin/contacts");
  revalidatePath("/admin/suppressions");
  revalidatePath("/admin");
}

// Tags manuales (§16.2): agrupaciones libres tipo "club", "profe"…
export async function setContactTags(
  contactId: string,
  tagsInput: string,
): Promise<ActionState> {
  await requireAdmin();
  const tags = [
    ...new Set(
      tagsInput
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag.length > 0 && tag.length <= 30),
    ),
  ].slice(0, 20);

  try {
    await convexMutation(api.contacts.setTags, { id: contactId, tags });
  } catch {
    return { error: "No se pudieron guardar los tags." };
  }
  revalidatePath(`/admin/contacts/${contactId}`);
  revalidatePath("/admin/contacts");
  return { ok: true };
}

// ─────────────────────────── Campañas ───────────────────────────

function campaignFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const preheader = String(formData.get("preheader") ?? "").trim();
  const bodyHtml = String(formData.get("body_html") ?? "").trim();
  // Facetas del segmento (§16.2), serializadas por el picker del formulario
  let segment: SegmentFacets = {};
  try {
    segment = parseFacets(
      JSON.parse(String(formData.get("segment_json") ?? "{}")),
    );
  } catch {
    segment = {};
  }
  return {
    name,
    subject: subject || null,
    preheader: preheader || null,
    bodyHtml: bodyHtml || null,
    segment,
  };
}

// Recuento en vivo para el picker de segmento del formulario
export async function countAudienceAction(
  facets: SegmentFacets,
): Promise<number> {
  await requireAdmin();
  return countSegmentAudience(null, parseFacets(facets));
}

// Email a contactos elegidos a mano (selección en /admin/contacts o botón
// de la ficha): campaña borrador con la faceta ids — mismo flujo de
// redactar/probar/enviar y mismas garantías (suscritos + supresiones).
export async function createCampaignFromContacts(
  rawIds: string[],
): Promise<ActionState> {
  await requireAdmin();
  const ids = sanitizeContactIds(rawIds);
  if (ids.length === 0) return { error: "No hay contactos seleccionados." };

  let campaignId: string;
  try {
    const emails = await convexQuery(api.contacts.emailsForIds, {
      ids: ids.slice(0, 1),
    });
    const name =
      ids.length === 1 && emails[0]
        ? `Email a ${emails[0]}`
        : `Email a ${ids.length} contactos`;
    campaignId = await convexMutation(api.campaigns.create, {
      name,
      subject: null,
      preheader: null,
      bodyHtml: null,
      segment: { ids },
    });
  } catch {
    return { error: "No se pudo crear el email." };
  }
  revalidatePath("/admin/campaigns");
  redirect(`/admin/campaigns/${campaignId}`);
}

// Email a un cliente de Shopify (/admin/customers): solo si su email ya es
// un contacto del CRM — sin contacto no hay consentimiento que respetar.
export async function createCampaignFromCustomerEmail(
  rawEmail: string,
): Promise<ActionState> {
  await requireAdmin();
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Email no válido." };

  const contact = await convexQuery(api.contacts.byEmail, { email });
  if (!contact) {
    return {
      error:
        "Este cliente no es contacto del CRM todavía — añádelo en Contactos primero.",
    };
  }
  if (contact.status !== "subscribed") {
    return {
      error: "Este contacto no está suscrito: no se le pueden enviar emails.",
    };
  }
  return createCampaignFromContacts([contact.id]);
}

// "Crear campaña con este filtro" desde /admin/contacts
export async function createCampaignFromFacets(facets: SegmentFacets) {
  await requireAdmin();
  const clean = parseFacets(facets);
  const campaignId = await convexMutation(api.campaigns.create, {
    name: `Campaña — ${describeFacets(clean)}`,
    subject: null,
    preheader: null,
    bodyHtml: null,
    segment: clean,
  });
  revalidatePath("/admin/campaigns");
  redirect(`/admin/campaigns/${campaignId}`);
}

export async function createCampaign(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const fields = campaignFields(formData);
  if (!fields.name) return { error: "La campaña necesita un nombre." };

  let campaignId: string;
  try {
    campaignId = await convexMutation(api.campaigns.create, fields);
  } catch {
    return { error: "No se pudo crear la campaña." };
  }

  revalidatePath("/admin/campaigns");
  redirect(`/admin/campaigns/${campaignId}`);
}

export async function updateCampaign(
  campaignId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const fields = campaignFields(formData);
  if (!fields.name) return { error: "La campaña necesita un nombre." };

  let result;
  try {
    result = await convexMutation(api.campaigns.update, {
      id: campaignId,
      ...fields,
    });
  } catch {
    return { error: "No se pudo guardar la campaña." };
  }
  if (result.status === "not_found") return { error: "La campaña no existe." };
  if (result.status === "not_draft") {
    return { error: "Solo se pueden editar borradores." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
  return { ok: true };
}

export async function deleteCampaign(campaignId: string) {
  await requireAdmin();
  const result = await convexMutation(api.campaigns.remove, { id: campaignId });
  if (result.status !== "ok") {
    throw new Error("Solo se pueden eliminar borradores.");
  }
  revalidatePath("/admin/campaigns");
}

// ───────────────────── Campañas: envío (§16.3) ─────────────────────

function notSendableError(campaign: {
  subject: string | null;
  bodyHtml: string | null;
}) {
  if (!campaign.subject?.trim()) return "Ponle un asunto antes de enviar.";
  if (!campaign.bodyHtml?.trim()) return "El email no tiene contenido.";
  return null;
}

async function getCampaignForSend(campaignId: string) {
  return await convexQuery(api.campaigns.get, { id: campaignId });
}

export async function sendTestCampaign(
  campaignId: string,
): Promise<ActionState> {
  const token = await requireAdmin();
  const campaign = await getCampaignForSend(campaignId);
  if (!campaign) return { error: "La campaña no existe." };
  const invalid = notSendableError(campaign);
  if (invalid) return { error: invalid };

  // La prueba se manda al email de la identidad de Convex Auth
  const adminEmail = (await fetchQuery(api.admins.me, {}, { token })) ?? "";
  if (!adminEmail) return { error: "No se pudo leer tu email de la sesión." };

  try {
    // Sin campaign_id a propósito: la prueba no pisa las métricas reales.
    // Se renderiza sin nombre para ver el comportamiento del fallback.
    const result = await sendCrmEmail({
      to: adminEmail,
      subject: `[Prueba] ${mergeName(campaign.subject ?? "", null)}`,
      react: CampaignEmail({
        bodyHtml: mergeName(campaign.bodyHtml ?? "", null),
        preheader: campaign.preheader,
        unsubscribeUrl: unsubscribeUrl(adminEmail),
      }),
      template: "campaign_test",
    });
    if ("skipped" in result) {
      return {
        error: "Tu email está en supresiones — quítalo para recibir pruebas.",
      };
    }
  } catch {
    return { error: "No se pudo enviar la prueba." };
  }
  return { ok: true };
}

export async function scheduleCampaign(
  campaignId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const campaign = await getCampaignForSend(campaignId);
  if (!campaign) return { error: "La campaña no existe." };
  if (!["draft", "scheduled"].includes(campaign.status)) {
    return { error: "Esta campaña ya no se puede programar." };
  }
  const invalid = notSendableError(campaign);
  if (invalid) return { error: invalid };

  const local = String(formData.get("scheduled_local") ?? "");
  const when = madridLocalToUtc(local);
  if (!when) return { error: "Fecha no válida." };
  if (isQuietHour(local)) {
    return {
      error: "Entre las 22:00 y las 9:00 no se programan envíos (quiet hours).",
    };
  }
  if (when.getTime() < Date.now() + 60_000) {
    return { error: "Esa hora ya ha pasado — elige una futura." };
  }

  let result;
  try {
    result = await convexMutation(api.campaigns.schedule, {
      id: campaignId,
      scheduledAt: when.getTime(),
    });
  } catch {
    return { error: "No se pudo programar la campaña." };
  }
  if (result.status !== "ok") {
    return { error: "Esta campaña ya no se puede programar." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
  return { ok: true };
}

export async function unscheduleCampaign(campaignId: string) {
  await requireAdmin();
  await convexMutation(api.campaigns.unschedule, { id: campaignId });
  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
}

export async function sendCampaignNow(
  campaignId: string,
): Promise<ActionState> {
  await requireAdmin();
  const campaign = await getCampaignForSend(campaignId);
  if (!campaign) return { error: "La campaña no existe." };
  if (!["draft", "scheduled"].includes(campaign.status)) {
    return { error: "Esta campaña ya está en marcha o enviada." };
  }
  const invalid = notSendableError(campaign);
  if (invalid) return { error: invalid };

  // Snapshot de destinatarios del segmento (idempotente) y a 'sending': el
  // cron del minuto siguiente empieza a enviar por lotes.
  try {
    await materializeCampaignAudience(
      null,
      campaignId,
      parseFacets(campaign.segment),
    );
  } catch {
    return { error: "No se pudo preparar la lista de destinatarios." };
  }

  let result;
  try {
    result = await convexMutation(api.campaigns.startSending, {
      id: campaignId,
    });
  } catch {
    return { error: "No se pudo iniciar el envío." };
  }
  if (result.status === "no_recipients") {
    return { error: "No hay destinatarios: ningún contacto suscrito." };
  }
  if (result.status !== "ok") {
    return { error: "No se pudo iniciar el envío." };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
  return { ok: true };
}

export async function pauseCampaign(campaignId: string) {
  await requireAdmin();
  await convexMutation(api.campaigns.pause, { id: campaignId });
  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
}

export async function resumeCampaign(campaignId: string) {
  await requireAdmin();
  await convexMutation(api.campaigns.resume, { id: campaignId });
  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
}

export async function cancelCampaign(campaignId: string) {
  await requireAdmin();
  // Los pendientes quedan como 'skipped'; un lote ya reclamado en vuelo
  // (≤40) puede terminar de salir. Todo en la misma mutation.
  await convexMutation(api.campaigns.cancel, { id: campaignId });
  revalidatePath("/admin/campaigns");
  revalidatePath(`/admin/campaigns/${campaignId}`);
}

export async function duplicateCampaign(campaignId: string) {
  await requireAdmin();
  const copyId = await convexMutation(api.campaigns.duplicate, {
    id: campaignId,
  });
  if (!copyId) throw new Error("La campaña no existe.");

  revalidatePath("/admin/campaigns");
  redirect(`/admin/campaigns/${copyId}`);
}

// ─────────────────────────── Supresiones ───────────────────────────

export async function addSuppression(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Email no válido." };

  try {
    // Si el email es un contacto, la mutation refleja también la baja
    await convexMutation(api.contacts.addSuppression, { email });
  } catch {
    return { error: "No se pudo añadir la supresión." };
  }

  revalidatePath("/admin/suppressions");
  revalidatePath("/admin/contacts");
  return { ok: true };
}

export async function removeSuppression(email: string) {
  await requireAdmin();
  await convexMutation(api.contacts.removeSuppression, { email });
  revalidatePath("/admin/suppressions");
}
