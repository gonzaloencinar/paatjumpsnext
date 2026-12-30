"use client";

import { useDictionary, useLocale } from "components/i18n/locale-context";
import { localeTag } from "lib/i18n/config";

export function FreeShippingProgress({
  subtotal,
  currencyCode,
  threshold,
  onContinue,
}: {
  subtotal: number;
  currencyCode: string;
  threshold: number;
  // Sin él no hay botón (la oferta de packs ya lleva al envío gratis).
  onContinue?: () => void;
}) {
  const locale = useLocale();
  const t = useDictionary();
  const remaining = Math.max(threshold - subtotal, 0);
  const qualified = remaining <= 0;
  const progress = Math.min((subtotal / threshold) * 100, 100);

  const formattedRemaining = new Intl.NumberFormat(localeTag(locale), {
    style: "currency",
    currency: currencyCode,
    currencyDisplay: "narrowSymbol",
  }).format(remaining);

  return (
    <div className="mb-2 rounded-[18px] bg-cell p-4">
      {qualified ? (
        <p className="text-sm font-medium">
          {t.cart.freeShippingUnlockedPrefix}{" "}
          <span className="text-orange-500">
            {t.cart.freeShippingUnlockedHighlight}
          </span>
          .
        </p>
      ) : (
        <p className="text-sm">
          {t.cart.remainingPrefix}{" "}
          <span className="font-semibold text-orange-500">
            {formattedRemaining}
          </span>{" "}
          {t.cart.remainingMiddle}{" "}
          <span className="font-semibold">{t.cart.remainingHighlight}</span>.
        </p>
      )}

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-linear-to-r from-orange-600 to-orange-400 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {!qualified && onContinue ? (
        <button
          type="button"
          onClick={onContinue}
          className="mt-3 block w-full rounded-full bg-white/10 p-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-white/15"
        >
          {t.cart.addMoreItems}
        </button>
      ) : null}
    </div>
  );
}
