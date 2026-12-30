import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import {
  internalQuery,
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { contactByEmail } from "./lib/crm";
import { exitFlows } from "./lib/flows";
import {
  REVIEW_MAX_AUTHOR,
  REVIEW_MAX_BODY,
  REVIEW_MAX_TITLE,
  REVIEW_MIN_BODY,
  publicName,
  reviewFamily,
  type FeedReview,
  type ProductReviews,
  type PublicReview,
} from "./lib/reviewDefs";
import { assertServerKey } from "./lib/server";

// Reseñas de producto con compra verificada (las de By City). El flujo
// "review" manda un enlace firmado por pedido (lib/reviews/link.ts); la reseña
// se publica al momento, se traduce sola a los demás idiomas
// (reviewTranslations.ts) y en /admin/reviews se puede ocultar.

const SHOWN = 30; // las que se pintan; nota y recuento salen de todas

async function orderById(ctx: QueryCtx | MutationCtx, orderId: number) {
  return await ctx.db
    .query("orders")
    .withIndex("by_order_id", (q) => q.eq("orderId", orderId))
    .first();
}

// Lo que pinta el formulario. La firma del enlace se comprueba en Next.
export const forOrder = query({
  args: { serverKey: v.string(), orderId: v.number() },
  handler: async (ctx, { serverKey, orderId }) => {
    assertServerKey(serverKey);
    const order = await orderById(ctx, orderId);
    if (!order?.email || order.cancelledAt !== undefined) return null;
    const contact = await contactByEmail(ctx, order.email);
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_order_and_product", (q) => q.eq("orderId", orderId))
      .take(100);
    return {
      firstName: contact?.firstName ?? null,
      author: reviews[0]?.author ?? publicName(contact?.firstName),
      lineItems: order.lineItems ?? null,
      reviews: reviews.map((r) => ({
        productId: r.productId,
        rating: r.rating,
        title: r.title ?? "",
        body: r.body,
      })),
    };
  },
});

const clean = (text: string) =>
  text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// Guarda o corrige la reseña de un producto del pedido: una por producto, y
// solo de lo que iba en él.
export const submit = mutation({
  args: {
    serverKey: v.string(),
    orderId: v.number(),
    productId: v.number(),
    productHandle: v.string(),
    productTitle: v.string(),
    rating: v.number(),
    title: v.string(),
    body: v.string(),
    author: v.string(),
  },
  handler: async (ctx, { serverKey, ...args }) => {
    assertServerKey(serverKey);
    const order = await orderById(ctx, args.orderId);
    const items: { product_id?: number | null }[] = Array.isArray(
      order?.lineItems,
    )
      ? order.lineItems
      : [];
    if (
      !order?.email ||
      order.cancelledAt !== undefined ||
      !items.some((i) => i.product_id === args.productId)
    ) {
      return { error: "not_in_order" as const };
    }
    const title = clean(args.title);
    const body = clean(args.body);
    const contact = await contactByEmail(ctx, order.email);
    const author =
      clean(args.author) || publicName(contact?.firstName) || "Paat Jumps";
    if (
      !Number.isInteger(args.rating) ||
      args.rating < 1 ||
      args.rating > 5 ||
      body.length < REVIEW_MIN_BODY ||
      body.length > REVIEW_MAX_BODY ||
      title.length > REVIEW_MAX_TITLE ||
      author.length > REVIEW_MAX_AUTHOR
    ) {
      return { error: "invalid" as const };
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_order_and_product", (q) =>
        q.eq("orderId", args.orderId).eq("productId", args.productId),
      )
      .first();
    const fields = {
      author,
      rating: args.rating,
      title: title || undefined,
      body,
      updatedAt: now,
    };
    let reviewId = existing?._id;
    if (existing) {
      const sameText =
        existing.body === body && (existing.title ?? "") === title;
      await ctx.db.patch("reviews", existing._id, {
        ...fields,
        // Texto corregido: la traducción anterior ya no vale.
        ...(sameText ? {} : { lang: undefined, translations: undefined }),
      });
    } else {
      reviewId = await ctx.db.insert("reviews", {
        ...fields,
        orderId: args.orderId,
        productId: args.productId,
        productHandle: args.productHandle,
        productTitle: args.productTitle,
        family: reviewFamily(args.productHandle),
        email: order.email,
        status: "published",
        createdAt: now,
      });
    }
    if (contact) await exitFlows(ctx, contact._id, ["review"], "reviewed");
    await ctx.scheduler.runAfter(0, internal.reviewTranslations.translate, {
      reviewId: reviewId!,
    });
    return { ok: true as const, isNew: !existing, author, email: order.email };
  },
});

export const get = internalQuery({
  args: { reviewId: v.id("reviews") },
  handler: async (ctx, { reviewId }) => await ctx.db.get("reviews", reviewId),
});

function toPublic(review: Doc<"reviews">, locale: string): PublicReview {
  const translation =
    review.lang !== locale ? review.translations?.[locale] : undefined;
  return {
    id: review._id,
    rating: review.rating,
    title: review.title ?? null,
    body: review.body,
    author: review.author,
    productHandle: review.productHandle,
    createdAt: review.createdAt,
    translated: translation
      ? { title: translation.title ?? null, body: translation.body }
      : null,
  };
}

// Reseñas publicadas de un modelo, en el idioma de la página.
export const forProduct = query({
  args: { serverKey: v.string(), handle: v.string(), locale: v.string() },
  handler: async (
    ctx,
    { serverKey, handle, locale },
  ): Promise<ProductReviews> => {
    assertServerKey(serverKey);
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_family_and_status", (q) =>
        q.eq("family", reviewFamily(handle)).eq("status", "published"),
      )
      .order("desc")
      .take(1000);
    const distribution = [0, 0, 0, 0, 0];
    let total = 0;
    for (const { rating } of reviews) {
      distribution[rating - 1]! += 1;
      total += rating;
    }
    return {
      count: reviews.length,
      average: reviews.length
        ? Math.round((total / reviews.length) * 10) / 10
        : 0,
      distribution,
      reviews: reviews.slice(0, SHOWN).map((r) => toPublic(r, locale)),
    };
  },
});

// Todas las publicadas, por páginas y con el texto original, para Google
// Merchant Center (app/feeds/google-reviews.xml).
export const feed = query({
  args: { serverKey: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { serverKey, paginationOpts }) => {
    assertServerKey(serverKey);
    const result = await ctx.db.query("reviews").paginate(paginationOpts);
    return {
      isDone: result.isDone,
      continueCursor: result.continueCursor,
      page: result.page
        .filter((r) => r.status === "published")
        .map(
          (r): FeedReview => ({
            id: r._id,
            rating: r.rating,
            title: r.title ?? null,
            body: r.body,
            author: r.author,
            lang: r.lang && r.lang !== "other" ? r.lang : null,
            productHandle: r.productHandle,
            createdAt: r.createdAt,
          }),
        ),
    };
  },
});

// ─────────────────────────── admin ───────────────────────────

export const list = query({
  args: { serverKey: v.string() },
  handler: async (ctx, { serverKey }) => {
    assertServerKey(serverKey);
    const reviews = await ctx.db.query("reviews").order("desc").take(300);
    return reviews.map((r) => ({
      id: r._id as string,
      status: r.status,
      rating: r.rating,
      title: r.title ?? null,
      body: r.body,
      // Para leer en el panel las escritas en otro idioma.
      spanish: r.lang !== "es" ? (r.translations?.es ?? null) : null,
      lang: r.lang ?? null,
      author: r.author,
      email: r.email,
      productTitle: r.productTitle,
      productHandle: r.productHandle,
      createdAt: r.createdAt,
    }));
  },
});

export const setStatus = mutation({
  args: {
    serverKey: v.string(),
    id: v.string(),
    status: v.union(v.literal("published"), v.literal("hidden")),
  },
  handler: async (ctx, { serverKey, id, status }) => {
    assertServerKey(serverKey);
    const reviewId = ctx.db.normalizeId("reviews", id);
    if (reviewId && (await ctx.db.get("reviews", reviewId))) {
      await ctx.db.patch("reviews", reviewId, { status });
    }
    return null;
  },
});
