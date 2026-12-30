"use server";

import { revalidatePath, updateTag } from "next/cache";
import { after } from "next/server";
import { api } from "@/convex/_generated/api";
import { convexMutation, convexQuery } from "@/lib/convex/server";
import { requireAdmin } from "@/lib/crm/actions";
import { CRM } from "@/lib/crm/config";
import { transportSend } from "@/lib/email/provider";
import { REPLY_TO } from "@/lib/flows/render";
import { productPath } from "@/lib/i18n/routes";
import { REVIEWS_TAG, orderedProducts } from "./data";
import { verifyReviewToken } from "./link";

export type SubmitReviewResult =
  | { ok: true }
  | { error: "link" | "invalid" | "generic" };

export async function submitReview(input: {
  token: string;
  productId: number;
  rating: number;
  title: string;
  body: string;
  author: string;
}): Promise<SubmitReviewResult> {
  const { productId, rating } = input;
  const title = String(input.title ?? "");
  const body = String(input.body ?? "");
  const orderId = verifyReviewToken(String(input.token ?? ""));
  if (orderId === null) return { error: "link" };
  try {
    const order = await convexQuery(api.reviews.forOrder, { orderId });
    const product = (await orderedProducts(order?.lineItems, "es")).find(
      (p) => p.productId === productId,
    );
    if (!product) return { error: "link" };
    const result = await convexMutation(api.reviews.submit, {
      orderId,
      productId,
      productHandle: product.handle,
      productTitle: product.title,
      rating,
      title,
      body,
      author: String(input.author ?? ""),
    });
    if ("error" in result) {
      return { error: result.error === "invalid" ? "invalid" : "link" };
    }
    updateTag(REVIEWS_TAG);
    after(async () => {
      try {
        await transportSend({
          to: REPLY_TO,
          subject: `Reseña ${result.isNew ? "nueva" : "corregida"} (${rating}/5): ${product.title}`,
          ...notice([
            `${"★".repeat(rating)}${"☆".repeat(5 - rating)}  ${product.title}`,
            ...(title.trim() ? [title.trim()] : []),
            body.trim(),
            `${result.author} · ${result.email}`,
            `Ya está publicada: ${CRM.baseUrl}${productPath("es", product.handle)}#resenas`,
            `Para ocultarla (spam, insultos, datos personales): ${CRM.baseUrl}/admin/reviews`,
          ]),
        });
      } catch (error) {
        console.error("[reviews] aviso al equipo", error);
      }
    });
    return { ok: true };
  } catch (error) {
    console.error("[reviews] submit", error);
    return { error: "generic" };
  }
}

function notice(lines: string[]) {
  const escape = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return {
    text: lines.join("\n\n"),
    html: lines
      .map((l) => `<p>${escape(l).replace(/\n/g, "<br />")}</p>`)
      .join("\n"),
  };
}

export async function setReviewStatus(
  id: string,
  status: "published" | "hidden",
) {
  await requireAdmin();
  await convexMutation(api.reviews.setStatus, { id, status });
  updateTag(REVIEWS_TAG);
  revalidatePath("/admin/reviews");
}
