// Emisión de un documento de Holded (ticket o rectificativa) por pasos:
// borrador → comprobar totales → aprobar → cobro/devolución en la tesorería
// "Shopify" → email. Cada paso se guarda en cuanto termina, así un corte a
// medias se retoma donde estaba en vez de emitir un segundo documento.

import { holdedFetch } from "./client";
import { ensureShopifyTreasury, parseEsNumber } from "./receipts";

export type Step = "draft" | "approved" | "paid";

export type DocumentPatch = {
  holdedId?: string | null;
  step?: Step;
  emailedAt?: number;
};

type HoldedDoc = {
  id: string;
  document_number: string | null;
  total: string;
  tax: string;
};

export async function issueDocument(input: {
  path: "/sales-receipts" | "/credit-notes";
  progress: {
    holdedId: string | null;
    step: string | null;
    emailedAt: number | null;
  };
  body: () => Promise<Record<string, unknown>>;
  mismatch: (total: number, tax: number) => string | null;
  payment: { date: string; description: string };
  email?: { emails: string[]; subject: string; message: string };
  save: (patch: DocumentPatch) => Promise<void>;
}) {
  const { path, progress, save } = input;
  let id = progress.holdedId;
  let step = (progress.step ?? "draft") as Step;

  if (!id) {
    const created = await holdedFetch<{ id: string }>(path, {
      method: "POST",
      body: await input.body(),
    });
    id = created.id;
    step = "draft";
    await save({ holdedId: id, step });
  }

  const draft = await holdedFetch<HoldedDoc>(`${path}/${id}`);
  const total = parseEsNumber(draft.total);
  const tax = parseEsNumber(draft.tax);

  if (step === "draft") {
    const mismatch = input.mismatch(total, tax);
    if (mismatch) {
      await holdedFetch(`${path}/${id}`, { method: "DELETE" });
      await save({ holdedId: null });
      throw new Error(`totales no cuadran: ${mismatch}`);
    }
    await holdedFetch(`${path}/${id}/approve`, { method: "POST", body: {} });
    step = "approved";
    await save({ step: "approved" });
  }

  if (step === "approved") {
    const treasuryId = await ensureShopifyTreasury();
    await holdedFetch(`${path}/${id}/payments`, {
      method: "POST",
      body: {
        amount: total.toFixed(2),
        date: input.payment.date,
        treasury_id: treasuryId,
        description: input.payment.description,
      },
    });
    await save({ step: "paid" });
  }

  const final = await holdedFetch<HoldedDoc>(`${path}/${id}`);

  const emailed = Boolean(input.email) && progress.emailedAt === null;
  if (input.email && emailed) {
    await holdedFetch(`${path}/${id}/send`, {
      method: "POST",
      body: input.email,
    });
    await save({ emailedAt: Date.now() });
  }

  return { total, tax, documentNumber: final.document_number, emailed };
}
