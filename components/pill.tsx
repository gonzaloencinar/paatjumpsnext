import { cn } from "lib/utils";

// Botón píldora de la tienda: el texto rueda en hover y la flecha gira dentro
// de su círculo. El contenedor (Link o button) lleva `pillClass(...)`.

const TONES = {
  brand: "bg-orange-600 text-white hover:bg-orange-500",
  white: "bg-white text-neutral-950 hover:bg-white/90",
  soft: "bg-white/10 text-white hover:bg-white/15",
};

export function pillClass(
  tone: keyof typeof TONES = "brand",
  className?: string,
) {
  return cn(
    "group/pill inline-flex h-12 items-center justify-between gap-4 rounded-full py-1 pl-6 pr-1 text-[15px] font-medium whitespace-nowrap transition-colors duration-200",
    TONES[tone],
    className,
  );
}

export function PillLabel({ children }: { children: string }) {
  // La copia que rueda es un ::after con attr(): no duplica texto en el HTML.
  return (
    <span className="pill-roll">
      <span data-text={children}>{children}</span>
    </span>
  );
}

export function PillArrow({
  icon = "arrow",
  className,
}: {
  icon?: "arrow" | "plus";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-icon={icon}
      className={cn(
        "group/dot grid size-10 flex-none place-items-center rounded-full bg-white text-neutral-950",
        className,
      )}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 10 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="transition-transform duration-500 ease-(--ease-out-expo) group-hover/pill:rotate-45 group-data-[icon=plus]/dot:group-hover/pill:rotate-90"
      >
        <path
          d={icon === "plus" ? "M5 0.5v9M0.5 5h9" : "M1.5 8.5 8 2M3 2h5v5"}
        />
      </svg>
    </span>
  );
}
