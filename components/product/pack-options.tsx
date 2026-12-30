"use client";

import clsx from "clsx";
import { RopeSwatches } from "components/cart/rope-swatches";
import { useShippingZone } from "components/cart/shipping-context";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import { fill } from "lib/i18n/dictionaries";
import { formatEuros } from "lib/i18n/money";
import type { PackChoice } from "./use-pack-choice";

// Selector "1 comba / 2 / 3 / pack mixto" con precio final, ahorro y un
// selector de color por comba. Los importes salen de lib/packs.ts.
export function PackOptions({ choice }: { choice: PackChoice }) {
  const locale = useLocale();
  const t = useDictionary();
  const zone = useShippingZone();
  const { options, selected, select, slots, setSlot, ropesOf } = choice;
  const single = options[0]!;

  return (
    <fieldset className="mb-6">
      <legend className="mb-3 text-sm font-medium text-white">
        {t.packs.heading}
      </legend>
      <div className="flex flex-col gap-2">
        {options.map((option) => {
          const active = option.id === selected.id;
          const count = option.families.length;
          const name =
            option.id === "mix"
              ? t.packs.mix
              : count === 1
                ? t.packs.single
                : fill(t.packs.pack[option.families[0]!], { n: count });
          // Solo es reclamo si el pack lo consigue y la comba suelta no.
          const unlocksShipping =
            zone !== null &&
            option.total >= zone.threshold &&
            single.total < zone.threshold;

          return (
            <div
              key={option.id}
              className={clsx(
                "rounded-[18px] bg-cell ring-2 transition",
                active
                  ? "ring-orange-500"
                  : "ring-transparent hover:ring-white/20",
              )}
            >
              <label className="flex cursor-pointer items-center gap-3 p-4 has-focus-visible:outline-2 has-focus-visible:outline-white">
                <input
                  type="radio"
                  name="pack"
                  className="sr-only"
                  checked={active}
                  onChange={() => select(option.id)}
                />
                <span
                  aria-hidden
                  className={clsx(
                    "size-5 flex-none rounded-full border-2 transition",
                    active
                      ? "border-[6px] border-orange-500 bg-white"
                      : "border-white/40",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight font-medium">
                    {name}
                  </span>
                  {option.saving > 0 ? (
                    <span className="mt-1 block text-sm text-orange-400">
                      {fill(t.packs.youSave, {
                        amount: formatEuros(locale, option.saving),
                        pct: option.percentage,
                      })}
                    </span>
                  ) : null}
                  {unlocksShipping ? (
                    <span className="mt-1.5 inline-block rounded-full bg-orange-600 px-2 py-0.5 text-xs font-medium text-white">
                      {t.packs.freeShipping}
                    </span>
                  ) : null}
                </span>
                <span className="flex-none text-right">
                  <span className="block text-lg leading-tight font-semibold tracking-tight">
                    {formatEuros(locale, option.total)}
                  </span>
                  {option.saving > 0 ? (
                    <s className="block text-sm text-white/60">
                      {formatEuros(locale, option.list)}
                    </s>
                  ) : null}
                  {count > 1 && option.id !== "mix" ? (
                    <span className="block text-xs text-white/70">
                      {fill(t.packs.perRope, {
                        price: formatEuros(locale, option.total / count),
                      })}
                    </span>
                  ) : null}
                </span>
              </label>

              {active && count > 1 ? (
                <div className="flex flex-col gap-4 border-t border-white/10 p-4">
                  <p className="text-sm text-white/70">
                    {t.packs.chooseColors}
                  </p>
                  {slots.map((rope, i) => (
                    <div key={i}>
                      <p className="mb-2 text-sm">
                        <span className="text-white/70">
                          {i + 1}. {t.packs.slot[rope.family]}:
                        </span>{" "}
                        <span className="font-medium">{rope.color}</span>
                      </p>
                      <RopeSwatches
                        ropes={ropesOf(rope.family)}
                        selectedId={rope.variant.id}
                        onSelect={(next) => setSlot(i, next)}
                        label={(r) =>
                          fill(t.packs.chooseColor, { title: r.product.title })
                        }
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
