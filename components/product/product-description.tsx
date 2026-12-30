import { AddToCart } from "components/cart/add-to-cart";
import { StickyAddToCart } from "components/cart/sticky-add-to-cart";
import Price from "components/price";
import Prose from "components/prose";
import { Product } from "lib/shopify/types";
import { VariantSelector } from "./variant-selector";

export function ProductDescription({ product }: { product: Product }) {
  return (
    <>
      <div className="mb-8 flex flex-col gap-5">
        <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] leading-none font-semibold tracking-[-0.055em]">
          {product.title}
        </h1>
        <div className="text-2xl font-medium tracking-[-0.04em] text-white">
          <Price
            amount={product.priceRange.maxVariantPrice.amount}
            sale
            currencyCode={product.priceRange.maxVariantPrice.currencyCode}
          />
        </div>
      </div>
      <VariantSelector options={product.options} variants={product.variants} />
      {product.descriptionHtml ? (
        <Prose
          className="mb-8 text-base leading-[1.6] dark:text-white/75"
          html={product.descriptionHtml}
        />
      ) : null}
      <AddToCart product={product} />
      <StickyAddToCart product={product} />
    </>
  );
}
