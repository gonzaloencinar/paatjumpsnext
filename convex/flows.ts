import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
  internalMutation,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server";
import { contactByEmail } from "./lib/crm";
import {
  CAP_MS,
  FLOWS,
  FLOW_KEYS,
  isFlowKey,
  toLocale,
  type FlowCondition,
  type FlowEmailId,
  type FlowKey,
} from "./lib/flowDefs";
import {
  boughtRecently,
  cancelEnrollment,
  enrollmentsOf,
  enterFlow,
  exitFlows,
  realOrders,
  saveLocale,
} from "./lib/flows";
import { assertServerKey } from "./lib/server";

// Motor de los flujos de email. Aquí se decide qué email toca a cada persona
// (salidas, condiciones y tope de 30 días, en la misma transacción que reserva
// la inscripción); lib/flows/engine.ts lo monta en su idioma y lo envía por
// Resend.

const DAY_MS = 86_400_000;
const LEASE_MS = 15 * 60_000; // si el envío se cae a medias, se reintenta
const MAX_ATTEMPTS = 6;
const REVIEW_RETRY_MS = 2 * DAY_MS;
const REVIEW_MAX_WAIT_MS = 45 * DAY_MS;

type Enrollment = Doc<"flow_enrollments">;

// Paso siguiente, o fin del flujo si era el último.
async function moveTo(ctx: MutationCtx, enrollment: Enrollment, step: number) {
  const next = FLOWS[enrollment.flow as FlowKey].steps[step];
  await ctx.db.patch("flow_enrollments", enrollment._id, {
    step,
    leased: false,
    attempts: 0,
    status: next ? "active" : "completed",
    nextRunAt: next ? Date.now() + next.delay * 60_000 : undefined,
  });
}

// Motivo por el que esta persona ya no debe seguir en el flujo, o null.
async function exitReason(
  ctx: MutationCtx,
  enrollment: Enrollment,
  contact: Doc<"contacts">,
  checkout: Doc<"checkouts"> | null,
  order: Doc<"orders"> | null,
): Promise<string | null> {
  const flow = enrollment.flow as FlowKey;
  if (contact.status !== "subscribed") return contact.status;
  if (FLOWS[flow].exitOnOrder) {
    const orders = await realOrders(ctx, contact.email);
    if (orders.some((o) => o.createdAt >= enrollment.createdAt)) return "order";
  }
  if (flow === "checkout" || flow === "cart") {
    if (checkout?.status !== "abandoned") return "checkout_closed";
    if (Array.isArray(checkout.lineItems) && checkout.lineItems.length === 0) {
      return "empty_cart";
    }
  }
  if (enrollment.orderId !== undefined) {
    if (
      order?.cancelledAt !== undefined ||
      order?.financialStatus === "refunded" ||
      order?.financialStatus === "voided"
    ) {
      return "order_canceled";
    }
  }
  return null;
}

async function conditionMet(
  ctx: MutationCtx,
  condition: FlowCondition | undefined,
  enrollment: Enrollment,
  contact: Doc<"contacts">,
): Promise<boolean> {
  if (!condition) return true;
  if (condition === "not_opened") {
    // Sin ninguna apertura registrada en toda la cuenta no sabemos si lo abrió
    // (Resend no está midiendo aperturas): mejor no repetirle el email.
    const measured = await ctx.db
      .query("email_sends")
      .withIndex("by_opened_at", (q) => q.gt("openedAt", 0))
      .first();
    if (!measured) return false;
    const sends = await ctx.db
      .query("email_sends")
      .withIndex("by_contact_and_created_at", (q) =>
        q.eq("contactId", contact._id).gte("createdAt", enrollment.createdAt),
      )
      .take(200);
    return !sends.some(
      (s) => s.openedAt !== undefined || s.clickedAt !== undefined,
    );
  }
  const count = (await realOrders(ctx, contact.email)).length;
  if (condition === "no_orders") return count === 0;
  if (condition === "has_orders") return count > 0;
  if (condition === "first_order") return count <= 1;
  return count > 1;
}

async function sentRecently(
  ctx: MutationCtx,
  contact: Doc<"contacts">,
  email: FlowEmailId,
) {
  const sends = await ctx.db
    .query("email_sends")
    .withIndex("by_contact_and_created_at", (q) =>
      q.eq("contactId", contact._id).gte("createdAt", Date.now() - CAP_MS),
    )
    .take(500);
  return sends.some((s) => s.flowEmail === email && s.status !== "failed");
}

// Reserva las inscripciones que ya tocan y devuelve solo las que tienen un
// email que enviar. Con contactId, solo las de esa persona (la bienvenida sale
// en el momento del alta, sin esperar al cron).
export const claimDue = mutation({
  args: {
    serverKey: v.string(),
    limit: v.number(),
    contactId: v.optional(v.string()),
  },
  handler: async (ctx, { serverKey, limit, contactId }) => {
    assertServerKey(serverKey);
    if (limit <= 0) return [];
    const now = Date.now();

    let due: Enrollment[];
    if (contactId !== undefined) {
      const id = ctx.db.normalizeId("contacts", contactId);
      if (!id) return [];
      const rows = await ctx.db
        .query("flow_enrollments")
        .withIndex("by_contact_and_flow", (q) => q.eq("contactId", id))
        .take(200);
      due = rows.filter(
        (e) => e.status === "active" && (e.nextRunAt ?? Infinity) <= now,
      );
    } else {
      due = await ctx.db
        .query("flow_enrollments")
        .withIndex("by_status_and_next_run_at", (q) =>
          q.eq("status", "active").gt("nextRunAt", 0).lte("nextRunAt", now),
        )
        .take(200);
    }

    const settings = new Map(
      (await ctx.db.query("flow_settings").take(50)).map((s) => [
        s.flow,
        s.enabled,
      ]),
    );

    const jobs = [];
    for (const enrollment of due) {
      if (jobs.length >= limit) break;
      if (!isFlowKey(enrollment.flow)) continue;
      const flow = enrollment.flow;
      // Flujo apagado con gente dentro: salen, para que al volver a encenderlo
      // no les lleguen de golpe emails de hace semanas.
      if (!settings.get(flow)) {
        await cancelEnrollment(ctx, enrollment._id, "flow_disabled");
        continue;
      }

      const contact = await ctx.db.get("contacts", enrollment.contactId);
      if (!contact) {
        await cancelEnrollment(ctx, enrollment._id, "no_contact");
        continue;
      }
      const checkout = enrollment.checkoutId
        ? await ctx.db.get("checkouts", enrollment.checkoutId)
        : null;
      const orderId = enrollment.orderId;
      const order =
        orderId !== undefined
          ? await ctx.db
              .query("orders")
              .withIndex("by_order_id", (q) => q.eq("orderId", orderId))
              .first()
          : null;

      const reason = await exitReason(
        ctx,
        enrollment,
        contact,
        checkout,
        order,
      );
      if (reason) {
        await cancelEnrollment(ctx, enrollment._id, reason);
        continue;
      }

      // La opinión se pide cuando ya la tiene en casa: sin enviar, se espera.
      if (
        flow === "review" &&
        enrollment.step === 0 &&
        order?.fulfillmentStatus !== "fulfilled"
      ) {
        if (now - enrollment.createdAt > REVIEW_MAX_WAIT_MS) {
          await cancelEnrollment(ctx, enrollment._id, "not_fulfilled");
        } else {
          await ctx.db.patch("flow_enrollments", enrollment._id, {
            nextRunAt: now + REVIEW_RETRY_MS,
          });
        }
        continue;
      }

      const step = FLOWS[flow].steps[enrollment.step];
      if (!step) {
        await moveTo(ctx, enrollment, enrollment.step);
        continue;
      }
      let email: FlowEmailId | null = null;
      for (const option of step.emails) {
        if (await conditionMet(ctx, option.when, enrollment, contact)) {
          email = option.id;
          break;
        }
      }
      if (
        !email ||
        (FLOWS[flow].cap && (await sentRecently(ctx, contact, email)))
      ) {
        await moveTo(ctx, enrollment, enrollment.step + 1);
        continue;
      }

      await ctx.db.patch("flow_enrollments", enrollment._id, {
        leased: true,
        nextRunAt: now + LEASE_MS,
      });
      jobs.push({
        id: enrollment._id as string,
        flow,
        step: enrollment.step,
        email,
        productHandle: enrollment.productHandle ?? null,
        orderId: orderId ?? null,
        contact: {
          id: contact._id as string,
          email: contact.email,
          firstName: contact.firstName ?? null,
          locale: toLocale(contact.locale) ?? "es",
        },
        checkout: checkout
          ? {
              checkoutId: checkout.checkoutId,
              origin: checkout.origin,
              recoveryUrl: checkout.recoveryUrl ?? null,
              lineItems: checkout.lineItems ?? null,
              totalPrice: checkout.totalPrice ?? null,
              currency: checkout.currency ?? null,
            }
          : null,
        orderItems: order?.lineItems ?? null,
      });
    }
    return jobs;
  },
});

// Resultado del envío de un trabajo reservado.
//  sent / skipped → al paso siguiente · suppressed → fuera del flujo
//  failed → se reintenta al vencer la reserva, hasta MAX_ATTEMPTS
export const settle = mutation({
  args: {
    serverKey: v.string(),
    id: v.string(),
    step: v.number(),
    result: v.union(
      v.literal("sent"),
      v.literal("skipped"),
      v.literal("suppressed"),
      v.literal("failed"),
    ),
  },
  handler: async (ctx, { serverKey, id, step, result }) => {
    assertServerKey(serverKey);
    const enrollmentId = ctx.db.normalizeId("flow_enrollments", id);
    const enrollment = enrollmentId
      ? await ctx.db.get("flow_enrollments", enrollmentId)
      : null;
    if (!enrollment) return null;

    // Aunque el flujo se haya cortado mientras se enviaba, el email salió:
    // cuenta para saber si el carrito se recuperó gracias a él.
    if (result === "sent" && enrollment.checkoutId) {
      const checkout = await ctx.db.get("checkouts", enrollment.checkoutId);
      if (checkout && checkout.recoverySentAt === undefined) {
        await ctx.db.patch("checkouts", checkout._id, {
          recoverySentAt: Date.now(),
        });
      }
    }
    if (enrollment.status !== "active" || enrollment.step !== step) return null;

    if (result === "sent" || result === "skipped") {
      await moveTo(ctx, enrollment, step + 1);
    } else if (result === "suppressed") {
      await cancelEnrollment(ctx, enrollment._id, "suppressed");
    } else if (enrollment.attempts + 1 >= MAX_ATTEMPTS) {
      await cancelEnrollment(ctx, enrollment._id, "failed");
    } else {
      await ctx.db.patch("flow_enrollments", enrollment._id, {
        attempts: enrollment.attempts + 1,
      });
    }
    return null;
  },
});

// ─────────────────────────── disparadores ───────────────────────────

// El primer email sale en el momento; si falla, lo reintenta el cron.
async function sendWelcomeNow(ctx: MutationCtx, contactId: Id<"contacts">) {
  await ctx.scheduler.runAfter(0, internal.jobs.welcome, { contactId });
}

// Alta en el pop-up o la barra. Quien ya estaba dentro recibe el reenvío del
// código, salvo que se lo acabemos de mandar.
export const onSignup = mutation({
  args: {
    serverKey: v.string(),
    contactId: v.string(),
    isNew: v.boolean(),
  },
  handler: async (ctx, { serverKey, contactId, isNew }) => {
    assertServerKey(serverKey);
    const id = ctx.db.normalizeId("contacts", contactId);
    if (!id) return null;
    if (isNew && (await enrollmentsOf(ctx, id, "welcome")).length === 0) {
      await enterFlow(ctx, id, "welcome");
      await sendWelcomeNow(ctx, id);
      return null;
    }
    const recent = await ctx.db
      .query("email_sends")
      .withIndex("by_contact_and_created_at", (q) =>
        q.eq("contactId", id).gte("createdAt", Date.now() - DAY_MS),
      )
      .take(100);
    const justSent = recent.some(
      (s) =>
        (s.flowEmail === "welcome_1" || s.flowEmail === "welcome_resend") &&
        s.status !== "failed",
    );
    if (!justSent) {
      await enterFlow(ctx, id, "welcome_resend");
      await sendWelcomeNow(ctx, id);
    }
    return null;
  },
});

// Navegación de un visitante identificado (app/api/track): productHandle si
// está viendo una comba, null si solo ha entrado en la web.
export const onVisit = mutation({
  args: {
    serverKey: v.string(),
    email: v.string(),
    locale: v.string(),
    productHandle: v.union(v.string(), v.null()),
  },
  handler: async (ctx, { serverKey, email, locale, productHandle }) => {
    assertServerKey(serverKey);
    const contact = await contactByEmail(ctx, email);
    if (!contact) return null;
    await saveLocale(ctx, contact, locale);

    if (productHandle) await exitFlows(ctx, contact._id, ["site"], "viewed");
    // Con un carrito o checkout a medias manda ese recordatorio, y a quien
    // acaba de comprar (entra a mirar su envío) no se le persigue.
    for (const flow of ["cart", "checkout"] as const) {
      const rows = await enrollmentsOf(ctx, contact._id, flow);
      if (rows.some((e) => e.status === "active")) return null;
    }
    if (await boughtRecently(ctx, email, 7)) return null;

    const flow = productHandle ? "browse" : "site";
    if (flow === "site") {
      const browsing = await enrollmentsOf(ctx, contact._id, "browse");
      if (browsing.some((e) => e.status === "active")) return null;
    }
    // Ya recibió este recordatorio hace menos de 30 días: no vuelve a entrar.
    const first = FLOWS[flow].steps[0]!.emails[0]!.id;
    if (await sentRecently(ctx, contact, first)) return null;
    await enterFlow(
      ctx,
      contact._id,
      flow,
      productHandle ? { productHandle } : {},
    );
    return null;
  },
});

// ─────────────────────────── aviso de stock ───────────────────────────

export const requestStockAlert = mutation({
  args: {
    serverKey: v.string(),
    email: v.string(),
    productHandle: v.string(),
    locale: v.string(),
  },
  handler: async (ctx, { serverKey, email, productHandle, locale }) => {
    assertServerKey(serverKey);
    await saveLocale(ctx, await contactByEmail(ctx, email), locale);
    const mine = await ctx.db
      .query("stock_alerts")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(100);
    const pending = mine.filter((a) => a.status === "pending");
    if (pending.some((a) => a.productHandle === productHandle)) return null;
    if (pending.length >= 20) return null; // más avisos que combas: abuso
    await ctx.db.insert("stock_alerts", {
      email,
      productHandle,
      locale: toLocale(locale) ?? "es",
      status: "pending",
      createdAt: Date.now(),
    });
    return null;
  },
});

export const pendingStockAlerts = query({
  args: { serverKey: v.string() },
  handler: async (ctx, { serverKey }) => {
    assertServerKey(serverKey);
    const setting = await ctx.db
      .query("flow_settings")
      .withIndex("by_flow", (q) => q.eq("flow", "back_in_stock"))
      .first();
    if (!setting?.enabled) return [];
    const rows = await ctx.db
      .query("stock_alerts")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .take(200);
    const out = [];
    for (const row of rows) {
      const contact = await contactByEmail(ctx, row.email);
      out.push({
        id: row._id as string,
        email: row.email,
        productHandle: row.productHandle,
        locale: toLocale(row.locale) ?? "es",
        contactId: (contact?._id as string | undefined) ?? null,
        firstName: contact?.firstName ?? null,
      });
    }
    return out;
  },
});

export const closeStockAlert = mutation({
  args: { serverKey: v.string(), id: v.string() },
  handler: async (ctx, { serverKey, id }) => {
    assertServerKey(serverKey);
    const alertId = ctx.db.normalizeId("stock_alerts", id);
    if (alertId && (await ctx.db.get("stock_alerts", alertId))) {
      await ctx.db.patch("stock_alerts", alertId, {
        status: "sent",
        sentAt: Date.now(),
      });
    }
    return null;
  },
});

// ─────────────────────────── admin ───────────────────────────

export const enabledFlows = query({
  args: { serverKey: v.string() },
  handler: async (ctx, { serverKey }) => {
    assertServerKey(serverKey);
    const rows = await ctx.db.query("flow_settings").take(50);
    return rows.filter((r) => r.enabled).map((r) => r.flow);
  },
});

export const overview = query({
  args: { serverKey: v.string() },
  handler: async (ctx, { serverKey }) => {
    assertServerKey(serverKey);
    const settings = await ctx.db.query("flow_settings").take(50);
    const out = [];
    for (const flow of FLOW_KEYS) {
      const active = await ctx.db
        .query("flow_enrollments")
        .withIndex("by_flow_and_status", (q) =>
          q.eq("flow", flow).eq("status", "active"),
        )
        .take(1000);
      const sends = await ctx.db
        .query("email_sends")
        .withIndex("by_flow", (q) => q.eq("flow", flow))
        .order("desc")
        .take(1000);
      const emails: Record<
        string,
        { sent: number; opened: number; clicked: number }
      > = {};
      for (const send of sends) {
        if (!send.flowEmail || send.sentAt === undefined) continue;
        const entry = (emails[send.flowEmail] ??= {
          sent: 0,
          opened: 0,
          clicked: 0,
        });
        entry.sent += 1;
        if (send.openedAt !== undefined) entry.opened += 1;
        if (send.clickedAt !== undefined) entry.clicked += 1;
      }
      const setting = settings.find((s) => s.flow === flow);
      out.push({
        flow,
        enabled: setting?.enabled ?? false,
        active: active.length,
        emails,
      });
    }
    return out;
  },
});

export const setEnabled = mutation({
  args: {
    serverKey: v.string(),
    flows: v.array(v.string()),
    enabled: v.boolean(),
  },
  handler: async (ctx, { serverKey, flows, enabled }) => {
    assertServerKey(serverKey);
    for (const flow of flows) {
      if (!isFlowKey(flow)) continue;
      const row = await ctx.db
        .query("flow_settings")
        .withIndex("by_flow", (q) => q.eq("flow", flow))
        .first();
      if (row) {
        await ctx.db.patch("flow_settings", row._id, {
          enabled,
          updatedAt: Date.now(),
        });
      } else {
        await ctx.db.insert("flow_settings", {
          flow,
          enabled,
          updatedAt: Date.now(),
        });
      }
    }
    return null;
  },
});

// Borra lo que quedó del sistema anterior (tablas ya fuera del esquema). Se
// ejecuta una vez tras desplegar: npx convex run flows:purgeLegacy --prod
export const purgeLegacy = internalMutation({
  args: {},
  handler: async (ctx) => {
    let deleted = 0;
    for (const table of [
      "automation_enrollments",
      "automation_steps",
      "automations",
    ]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db = ctx.db as any;
      for (const row of await db.query(table).take(2000)) {
        await db.delete(row._id);
        deleted += 1;
      }
    }
    return { deleted };
  },
});
