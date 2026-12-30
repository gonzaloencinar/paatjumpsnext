import clsx from "clsx";
import Price from "./price";

const Label = ({
  title,
  amount,
  currencyCode,
  position = "bottom",
}: {
  title: string;
  amount: string;
  currencyCode: string;
  position?: "bottom" | "center";
}) => {
  return (
    <div
      className={clsx(
        "absolute bottom-0 left-0 flex w-full p-3 @container/label",
        {
          "lg:px-20 lg:pb-[35%]": position === "center",
        },
      )}
    >
      <div className="flex items-center min-h-11 max-w-full rounded-full bg-black/65 p-1 text-[13px] font-medium text-white backdrop-blur-md">
        <h3 className="mr-3 line-clamp-2 grow pl-3 leading-tight tracking-tight">
          {title}
        </h3>
        <Price
          className="flex-none rounded-full bg-white px-3 py-2 font-semibold text-neutral-950 tabular-nums"
          amount={amount}
          sale
          currencyCode={currencyCode}
          currencyCodeClassName="hidden @[275px]/label:inline"
        />
      </div>
    </div>
  );
};

export default Label;
