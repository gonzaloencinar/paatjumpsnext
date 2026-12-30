import { StarIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/admin/page-header";
import { ReviewStatusButton } from "@/components/admin/review-status-button";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { convexQuery } from "@/lib/convex/server";
import { formatDateTime } from "@/lib/crm/format";
import { productPath } from "@/lib/i18n/routes";

export const metadata = { title: "Reseñas" };

export default async function ReviewsPage() {
  const reviews = await convexQuery(api.reviews.list, {});
  return (
    <div className="flex flex-col">
      <PageHeader
        title="Reseñas"
        description="Se publican solas y traducidas. Oculta solo spam, insultos o datos personales"
      />
      <div className="flex flex-col gap-3 p-4 md:p-6">
        {reviews.length === 0 ? (
          <Empty className="rounded-xl border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <StarIcon />
              </EmptyMedia>
              <EmptyTitle>Aún no hay reseñas</EmptyTitle>
              <EmptyDescription>
                Se piden por email dos semanas después de cada pedido enviado
                (flujo «Reseñas» de Automatizaciones).
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          reviews.map((review) => (
            <article key={review.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  aria-label={`${review.rating} de 5`}
                  className="tracking-widest"
                >
                  {"★".repeat(review.rating)}
                  <span className="opacity-30">
                    {"★".repeat(5 - review.rating)}
                  </span>
                </span>
                <a
                  href={`${productPath("es", review.productHandle)}#resenas`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {review.productTitle}
                </a>
                {review.status === "hidden" ? (
                  <Badge variant="secondary">Oculta</Badge>
                ) : null}
                <div className="ml-auto">
                  <ReviewStatusButton id={review.id} status={review.status} />
                </div>
              </div>
              {review.title ? (
                <p className="mt-3 font-medium">{review.title}</p>
              ) : null}
              <p className="mt-1 text-sm break-words whitespace-pre-line">
                {review.body}
              </p>
              {review.spanish ? (
                <p className="mt-3 border-l-2 pl-3 text-sm break-words whitespace-pre-line text-muted-foreground">
                  {review.spanish.title ? `${review.spanish.title}\n` : ""}
                  {review.spanish.body}
                </p>
              ) : null}
              <p className="mt-3 text-xs text-muted-foreground">
                {review.author} · {review.email} ·{" "}
                {formatDateTime(new Date(review.createdAt).toISOString())}
                {review.lang === null ? " · sin traducir todavía" : ""}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
