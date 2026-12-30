"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useCart } from "components/cart/cart-context";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import { FreeShippingBar } from "components/marketing/free-shipping-bar";
import { PillArrow, pillClass, PillLabel } from "components/pill";
import { fill } from "lib/i18n/fill";
import { pagePath } from "lib/i18n/routes";
import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

// Descuento de bienvenida: barra de arriba + pop-up. El pop-up se abre desde la
// barra o solo (a los 6 s o al ir a salir) y va por pasos para no perder a
// nadie: el email se guarda en el primero y el teléfono es opcional. El layout
// solo lo monta si el flujo de bienvenida está encendido y no conocemos ya al
// visitante; en cuanto se apunta, la barra pasa a la de envío gratis.

const OPEN_AFTER_MS = 6000;
const DISMISSED_KEY = "pj_popup_dismissed";
const DISMISSED_FOR_MS = 14 * 24 * 60 * 60 * 1000;

type Step = "email" | "phone" | "done";

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISSED_KEY));
    return at > 0 && Date.now() - at < DISMISSED_FOR_MS;
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {
    // Sin almacenamiento (modo privado): volverá a salir, no pasa nada.
  }
}

const inputClass =
  "h-14 w-full rounded-full border border-white/25 bg-white/10 px-6 text-base text-white outline-none placeholder:text-white/60 focus-visible:border-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500/50";
const quietButtonClass =
  "self-center px-4 py-2 text-sm text-white/80 transition-colors hover:text-orange-400";

export function WelcomeOffer({
  code,
  percentage,
}: {
  code: string;
  percentage: number;
}) {
  const t = useDictionary().popup;
  const locale = useLocale();
  const { cart } = useCart();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);

  const signedUp = step !== "email";
  // Llegó con ?code=… en este mismo aterrizaje, antes de que el servidor lo
  // sepa: no se le pide el email para darle lo que ya tiene.
  const hasCode = Boolean(
    cart?.discountCodes?.some((d) => d.applicable && d.code === code),
  );

  useEffect(() => {
    if (hasCode || recentlyDismissed()) return;
    let opened = false;
    const show = () => {
      // Con el carrito, el menú o los filtros abiertos no se interrumpe.
      if (opened || document.querySelector('[role="dialog"]')) return;
      opened = true;
      stop();
      setOpen(true);
    };
    const onLeave = (event: MouseEvent) => {
      if (event.clientY <= 0 && !event.relatedTarget) show();
    };
    const timer = setInterval(show, OPEN_AFTER_MS);
    document.addEventListener("mouseout", onLeave);
    const stop = () => {
      clearInterval(timer);
      document.removeEventListener("mouseout", onLeave);
    };
    return stop;
  }, [hasCode]);

  useEffect(() => {
    if (step === "phone") inputRef.current?.focus();
    if (step === "done") doneRef.current?.focus();
  }, [step]);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setError(null);
      if (!signedUp) rememberDismissed();
    }
  }

  async function post(path: string, body: Record<string, string>) {
    setSending(true);
    setError(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, locale }),
      });
      if (res.ok) return true;
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(
        json?.error === "invalid_email"
          ? t.invalidEmail
          : json?.error === "invalid_phone"
            ? t.invalidPhone
            : json?.error === "rate_limited"
              ? t.rateLimited
              : t.genericError,
      );
    } catch {
      setError(t.genericError);
    } finally {
      setSending(false);
    }
    return false;
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = String(data.get("email") ?? "").trim();
    const ok = await post("/api/subscribe", {
      email: value,
      website: String(data.get("website") ?? ""),
    });
    if (!ok) return;
    document.documentElement.dataset.known = "true"; // ver VisitTracker
    setEmail(value);
    setStep("phone");
  }

  async function submitPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (
      await post("/api/subscribe/phone", {
        phone: String(data.get("phone") ?? ""),
      })
    ) {
      setStep("done");
    }
  }

  const errorLine = error ? (
    <p role="alert" className="text-sm text-orange-400">
      {error}
    </p>
  ) : null;

  return (
    <>
      {signedUp || hasCode ? (
        <FreeShippingBar />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="group flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-0.5 bg-linear-to-r from-orange-700 via-orange-600 to-orange-700 px-4 py-2 text-center text-sm text-white"
        >
          <span className="font-semibold">{fill(t.bar, { percentage })}</span>
          <span className="font-medium underline decoration-white/60 underline-offset-4 transition-colors group-hover:decoration-white">
            {t.barCta}
          </span>
        </button>
      )}

      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/75 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup
            initialFocus={inputRef}
            className="fixed top-1/2 left-1/2 z-[60] grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-neutral-950 text-white ring-1 ring-white/15 transition-[opacity,scale] duration-300 ease-(--ease-out-expo) data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none md:max-w-4xl md:grid-cols-2"
          >
            <div className="relative h-36 md:h-auto [@media(max-height:560px)]:hidden md:[@media(max-height:560px)]:block">
              <Image
                src="/email/popup.webp"
                alt=""
                fill
                sizes="(min-width: 768px) 448px, 100vw"
                className="object-cover object-[50%_18%] md:object-center"
              />
            </div>

            <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 md:min-h-[34rem] md:p-10">
              {step === "email" ? (
                <>
                  <div>
                    <Dialog.Title className="text-4xl leading-none font-bold tracking-tight text-balance md:text-5xl">
                      {fill(t.title, { percentage })}{" "}
                      <span className="mt-2 block text-xl leading-tight font-medium tracking-normal text-orange-400 md:text-2xl">
                        {t.subtitle}
                      </span>
                    </Dialog.Title>
                    <Dialog.Description className="mt-4 text-base text-white/90">
                      {t.body}
                    </Dialog.Description>
                  </div>
                  <form onSubmit={submitEmail} className="flex flex-col gap-3">
                    <input
                      ref={inputRef}
                      type="email"
                      name="email"
                      required
                      autoComplete="email"
                      placeholder={t.emailPlaceholder}
                      aria-label={t.yourEmail}
                      className={inputClass}
                    />
                    {/* honeypot anti-bots: oculto para humanos */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden
                      className="hidden"
                    />
                    {errorLine}
                    <button
                      type="submit"
                      disabled={sending}
                      className={pillClass(
                        "brand",
                        "h-14 w-full pr-1.5 text-base disabled:opacity-60",
                      )}
                    >
                      <PillLabel>
                        {sending ? t.sending : fill(t.submit, { percentage })}
                      </PillLabel>
                      <PillArrow className="size-11" />
                    </button>
                    <Dialog.Close className={quietButtonClass}>
                      {t.decline}
                    </Dialog.Close>
                  </form>
                  <p className="text-xs leading-relaxed text-white/70">
                    {t.legal}{" "}
                    <Link
                      href={pagePath(locale, "politica-de-privacidad")}
                      target="_blank"
                      className="underline underline-offset-2 transition-colors hover:text-orange-400"
                    >
                      {t.privacy}
                    </Link>
                  </p>
                </>
              ) : step === "phone" ? (
                <>
                  <div>
                    <Dialog.Title className="text-3xl leading-tight font-bold tracking-tight md:text-4xl">
                      {t.phoneTitle}
                    </Dialog.Title>
                    <Dialog.Description className="mt-4 text-base text-white/90">
                      {t.phoneBody}
                    </Dialog.Description>
                  </div>
                  <form onSubmit={submitPhone} className="flex flex-col gap-3">
                    <input
                      key="phone"
                      ref={inputRef}
                      type="tel"
                      name="phone"
                      required
                      autoComplete="tel"
                      placeholder={t.yourPhone}
                      aria-label={t.yourPhone}
                      className={inputClass}
                    />
                    {errorLine}
                    <button
                      type="submit"
                      disabled={sending}
                      className={pillClass(
                        "brand",
                        "h-14 w-full pr-1.5 text-base disabled:opacity-60",
                      )}
                    >
                      <PillLabel>
                        {sending ? t.sending : t.phoneSubmit}
                      </PillLabel>
                      <PillArrow className="size-11" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setStep("done");
                      }}
                      className={quietButtonClass}
                    >
                      {t.phoneSkip}
                    </button>
                  </form>
                  <p className="text-xs leading-relaxed text-white/70">
                    {t.phoneLegal}
                  </p>
                </>
              ) : (
                <>
                  <div>
                    <Dialog.Title className="text-3xl leading-tight font-bold tracking-tight md:text-4xl">
                      {t.doneTitle}
                    </Dialog.Title>
                    <Dialog.Description className="mt-4 text-base wrap-anywhere text-white/90">
                      {fill(t.doneBody, { email })}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close
                    ref={doneRef}
                    className={pillClass(
                      "brand",
                      "h-14 w-full pr-1.5 text-base",
                    )}
                  >
                    <PillLabel>{t.keepShopping}</PillLabel>
                    <PillArrow className="size-11" />
                  </Dialog.Close>
                </>
              )}
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
