import Price from "components/price";
import Prose from "components/prose";
import { VisitTracker } from "components/analytics/visit-tracker";
import { stockAlertsEnabled } from "lib/flows/offer";
import type { Locale } from "lib/i18n/config";
import { Product } from "lib/shopify/types";
import { BuyBox } from "./buy-box";
import { ReviewsSummary } from "./reviews";
import { VariantSelector } from "./variant-selector";

export async function ProductDescription({
  product,
  locale,
}: {
  product: Product;
  locale: Locale;
}) {
  return (
    <>
      <div className="mb-8 flex flex-col gap-5">
        <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] leading-none font-semibold tracking-[-0.055em]">
          {product.title}
        </h1>
        <ReviewsSummary handle={product.handle} locale={locale} />
        <div className="text-2xl font-medium tracking-[-0.04em] text-white">
          <Price
            amount={product.priceRange.maxVariantPrice.amount}
            sale
            currencyCode={product.priceRange.maxVariantPrice.currencyCode}
          />
        </div>
      </div>
      <VariantSelector options={product.options} variants={product.variants} />
      <BuyBox product={product} stockAlerts={await stockAlertsEnabled()} />
      <VisitTracker handle={product.handle} />
      {product.descriptionHtml ? (
        <Prose
          className="mt-8 text-base leading-[1.6] dark:text-white/75"
          html={product.descriptionHtml}
        />
      ) : null}
    </>
  );
}
