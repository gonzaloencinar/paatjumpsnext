import clsx from "clsx";
import Image from "next/image";
import { SaleBadge } from "components/marketing/sale-context";
import Label from "../label";

export function GridTileImage({
  isInteractive = true,
  active,
  label,
  ...props
}: {
  isInteractive?: boolean;
  active?: boolean;
  label?: {
    title: string;
    amount: string;
    currencyCode: string;
    position?: "bottom" | "center";
  };
} & React.ComponentProps<typeof Image>) {
  return (
    <div
      className={clsx(
        "group flex h-full w-full items-center justify-center overflow-hidden rounded-[22px] bg-panel",
        {
          "relative outline-1 -outline-offset-1 outline-white/[0.06]": label,
          "outline-2 outline-offset-2 outline-orange-500": active,
        },
      )}
    >
      {props.src ? (
        <Image
          className={clsx("relative h-full w-full object-contain", {
            "transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-[1.04]":
              isInteractive,
          })}
          {...props}
        />
      ) : null}
      {label ? <SaleBadge /> : null}
      {label ? (
        <Label
          title={label.title}
          amount={label.amount}
          currencyCode={label.currencyCode}
          position={label.position}
        />
      ) : null}
    </div>
  );
}
