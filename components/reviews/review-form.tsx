"use client";

import {
  REVIEW_MAX_AUTHOR,
  REVIEW_MAX_BODY,
  REVIEW_MAX_TITLE,
  REVIEW_MIN_BODY,
} from "@/convex/lib/reviewDefs";
import { useDictionary } from "components/i18n/locale-context";
import { pillClass } from "components/pill";
import { submitReview } from "lib/reviews/actions";
import type { OrderedProduct } from "lib/reviews/ordered";
import Image from "next/image";
import { useState, useTransition, type FormEvent } from "react";
import { Stars } from "./stars";

type Item = OrderedProduct & {
  review: { rating: number; title: string; body: string } | null;
};

const fieldClass =
  "mt-2 w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-base text-white outline-none placeholder:text-white/60 focus-visible:border-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500/50";

// Formulario de /resenas: una tarjeta por comba del pedido.
export function ReviewForm({
  token,
  author: initialAuthor,
  items,
}: {
  token: string;
  author: string;
  items: Item[];
}) {
  const { reviews: t } = useDictionary();
  const [author, setAuthor] = useState(initialAuthor);
  return (
    <>
      <label className="mt-8 block text-[15px] font-medium">
        {t.name}
        <input
          type="text"
          value={author}
          maxLength={REVIEW_MAX_AUTHOR}
          autoComplete="given-name"
          onChange={(event) => setAuthor(event.target.value)}
          className={fieldClass}
        />
      </label>
      {items.map((item) => (
        <ItemForm
          key={item.productId}
          item={item}
          token={token}
          author={author}
        />
      ))}
    </>
  );
}

function ItemForm({
  item,
  token,
  author,
}: {
  item: Item;
  token: string;
  author: string;
}) {
  const { reviews: t } = useDictionary();
  const [rating, setRating] = useState(item.review?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState(item.review?.title ?? "");
  const [body, setBody] = useState(item.review?.body ?? "");
  const [editing, setEditing] = useState(!item.review);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const active = hover || rating;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!rating) return setError(t.needRating);
    if (body.trim().length < REVIEW_MIN_BODY) return setError(t.needBody);
    setError(null);
    startTransition(async () => {
      const result = await submitReview({
        token,
        productId: item.productId,
        rating,
        title,
        body,
        author,
      }).catch(() => ({ error: "generic" as const }));
      if (!("error" in result)) setEditing(false);
      else if (result.error === "invalid") setError(t.needBody);
      else setError(result.error === "link" ? t.badBody : t.error);
    });
  }

  return (
    <section
      id={`comba-${item.productId}`}
      className="mt-2.5 scroll-mt-(--header-h) rounded-[20px] bg-panel p-5 md:p-6"
    >
      <header className="flex items-center gap-4">
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            width={80}
            height={80}
            className="size-20 rounded-xl bg-cell object-cover"
          />
        ) : null}
        <h2 className="text-lg leading-snug font-semibold">{item.title}</h2>
      </header>
      {editing ? (
        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-5">
          <fieldset onMouseLeave={() => setHover(0)}>
            <legend className="text-[15px] font-medium">{t.rating}</legend>
            <div className="mt-1 flex flex-wrap items-center gap-x-3">
              <div className="-ml-1.5 flex">
                {t.labels.map((label, i) => (
                  <label
                    key={label}
                    onMouseEnter={() => setHover(i + 1)}
                    className={`cursor-pointer rounded-lg px-1.5 text-4xl leading-none has-focus-visible:outline-2 has-focus-visible:outline-orange-500 ${i < active ? "text-orange-400" : "text-white/25"}`}
                  >
                    <input
                      type="radio"
                      name={`rating-${item.productId}`}
                      value={i + 1}
                      checked={rating === i + 1}
                      onChange={() => setRating(i + 1)}
                      className="sr-only"
                    />
                    <span aria-hidden>★</span>
                    <span className="sr-only">
                      {i + 1}: {label}
                    </span>
                  </label>
                ))}
              </div>
              <span aria-hidden className="text-[15px] text-white/80">
                {active ? t.labels[active - 1] : ""}
              </span>
            </div>
          </fieldset>
          <label className="text-[15px] font-medium">
            {t.titleField}
            <input
              type="text"
              value={title}
              maxLength={REVIEW_MAX_TITLE}
              onChange={(event) => setTitle(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-[15px] font-medium">
            {t.bodyField}
            <textarea
              rows={4}
              value={body}
              maxLength={REVIEW_MAX_BODY}
              placeholder={t.placeholder}
              onChange={(event) => setBody(event.target.value)}
              className={fieldClass}
            />
          </label>
          {error ? (
            <p role="alert" className="text-[15px] text-orange-400">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className={pillClass(
              "brand",
              "self-start px-6 disabled:opacity-60",
            )}
          >
            {pending ? t.sending : t.submit}
          </button>
        </form>
      ) : (
        <div role="status" className="mt-5">
          <Stars rating={rating} className="size-5" />
          <p className="mt-2">{t.done}</p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-2 text-[15px] underline underline-offset-2 transition-colors hover:text-orange-400"
          >
            {t.edit}
          </button>
        </div>
      )}
    </section>
  );
}
