"use client";

import { useDictionary, useLocale } from "components/i18n/locale-context";
import { pillClass } from "components/pill";
import { FormEvent, useState } from "react";

// "Avísame cuando vuelva" en la ficha de una comba agotada (/api/stock-alert).
export function StockAlertForm({ handle }: { handle: string }) {
  const { popup, stockAlert: t } = useDictionary();
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [invalid, setInvalid] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    const res = await fetch("/api/stock-alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        handle,
        locale,
        email: String(data.get("email") ?? ""),
        website: String(data.get("website") ?? ""),
      }),
    }).catch(() => null);
    setInvalid(res?.status === 422);
    setStatus(res?.ok ? "done" : "error");
  }

  if (status === "done") {
    return (
      <p role="status" className="mt-4 text-white">
        {t.done}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6">
      <p className="text-lg font-semibold">{t.title}</p>
      <p className="mt-1 text-sm text-white/80">{t.body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder={popup.emailPlaceholder}
          aria-label={popup.yourEmail}
          className="h-12 min-w-48 flex-1 rounded-full border border-white/25 bg-white/10 px-5 text-base text-white outline-none placeholder:text-white/60 focus-visible:border-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500/50"
        />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className={pillClass("white", "px-6 disabled:opacity-60")}
        >
          {status === "sending" ? popup.sending : t.submit}
        </button>
      </div>
      {status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-orange-400">
          {invalid ? popup.invalidEmail : popup.genericError}
        </p>
      ) : null}
    </form>
  );
}
