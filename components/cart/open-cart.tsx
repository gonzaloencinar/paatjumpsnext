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
        "flex h-[42px] items-center gap-2.5 rounded-full bg-white p-1 text-sm font-medium text-neutral-950 transition-colors hover:bg-white/90 md:pl-4",
        className,
      )}
    >
      <span className="hidden md:block">{label}</span>
      <span
        className={clsx(
          "grid size-[34px] place-items-center rounded-full text-white tabular-nums",
          quantity ? "bg-orange-600 font-semibold" : "bg-neutral-950",
        )}
      >
        {quantity ? quantity : <ShoppingBagIcon className="size-4" />}
      </span>
    </span>
  );
}
