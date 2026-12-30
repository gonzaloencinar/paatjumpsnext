"use client";

import type { PublicReview } from "@/convex/lib/reviewDefs";
import { useDictionary } from "components/i18n/locale-context";
import { pillClass } from "components/pill";
import { fill } from "lib/i18n/fill";
import { useState } from "react";
import { Stars } from "./stars";

type Review = PublicReview & { date: string; color: string | null };

const INITIAL = 4;

export function ReviewList({ reviews }: { reviews: Review[] }) {
  const { reviews: t } = useDictionary();
  const [all, setAll] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 md:gap-2.5">
      <ul className="flex flex-col gap-1.5 md:gap-2.5">
        {(all ? reviews : reviews.slice(0, INITIAL)).map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
      {!all && reviews.length > INITIAL ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className={pillClass("soft", "self-start px-6")}
        >
          {t.more}
        </button>
      ) : null}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const { reviews: t } = useDictionary();
  // Escrita en otro idioma: se lee traducida, con el original a un clic.
  const [original, setOriginal] = useState(false);
  const text = review.translated && !original ? review.translated : review;
  return (
    <article className="rounded-[16px] bg-panel p-5 md:rounded-[20px] md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Stars rating={review.rating} className="size-[18px]" />
        <span className="sr-only">
          {fill(t.outOf, { rating: review.rating })}
        </span>
        <span className="text-sm text-white/75">{review.date}</span>
      </div>
      {text.title ? (
        <h3 className="mt-4 text-lg leading-snug font-semibold break-words">
          {text.title}
        </h3>
      ) : null}
      <p className="mt-2 leading-relaxed break-words whitespace-pre-line text-white/90">
        {text.body}
      </p>
      {review.translated ? (
        <p className="mt-3 text-sm text-white/75">
          {original ? t.original : t.auto}
          {" · "}
          <button
            type="button"
            onClick={() => setOriginal(!original)}
            className="underline underline-offset-2 transition-colors hover:text-orange-400"
          >
            {original ? t.seeTranslation : t.seeOriginal}
          </button>
        </p>
      ) : null}
      <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-white/75">
        <span className="font-semibold text-white">{review.author}</span>
        <span>✓ {t.verified}</span>
        {review.color ? <span>{review.color}</span> : null}
      </p>
    </article>
  );
}
