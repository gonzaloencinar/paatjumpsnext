"use client";

import clsx from "clsx";
import { useLocale } from "components/i18n/locale-context";
import { useSale } from "components/marketing/sale-context";
import { localeTag } from "lib/i18n/config";
import { salePrice } from "lib/sale";

const Price = ({
  amount,
  className,
  currencyCode = "USD",
  currencyCodeClassName,
  sale: applySale = false,
}: {
  amount: string;
  className?: string;
  currencyCode: string;
  currencyCodeClassName?: string;
  // Precio de catálogo (ficha, grid): durante una campaña (lib/sale.ts) pinta
  // el original tachado + el rebajado. Los importes del carrito ya vienen con
  // el descuento de Shopify y NO lo llevan.
  sale?: boolean;
} & React.ComponentProps<"p">) => {
  const locale = useLocale();
  const sale = useSale();
  const format = (value: number) =>
    new Intl.NumberFormat(localeTag(locale), {
      style: "currency",
      currency: currencyCode,
      currencyDisplay: "narrowSymbol",
    }).format(value);

  const original = parseFloat(amount);
  const discounted =
    applySale && sale ? salePrice(original, sale.percentage) : null;

  return (
    <p suppressHydrationWarning={true} className={className}>
      {discounted !== null ? (
        <>
          <s className="mr-1.5 font-normal opacity-70">{format(original)}</s>
          {format(discounted)}
        </>
      ) : (
        format(original)
      )}
      <span
        className={clsx("ml-1 inline", currencyCodeClassName)}
      >{`${currencyCode}`}</span>
    </p>
  );
};

export default Price;
