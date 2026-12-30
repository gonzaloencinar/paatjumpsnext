import { ShoppingBagIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

export default function OpenCart({
  className,
  label,
  quantity,
}: {
  className?: string;
  label: string;
  quantity?: number;
}) {
  return (
    <span
      className={clsx(
        "relative flex h-[42px] items-center gap-2.5 rounded-full bg-white p-1 text-sm font-medium text-neutral-950 transition-colors hover:bg-white/90 md:pl-4",
        className,
      )}
    >
      <span className="hidden md:block">{label}</span>
      <span className="grid size-[34px] place-items-center rounded-full bg-neutral-950 text-white">
        <ShoppingBagIcon className="size-4" />
      </span>
      {quantity ? (
        <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange-600 px-1 text-[11px] leading-none font-semibold text-white tabular-nums ring-2 ring-panel">
          {quantity > 99 ? "99+" : quantity}
        </span>
      ) : null}
    </span>
  );
}
