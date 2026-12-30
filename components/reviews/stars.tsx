const PATH =
  "M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z";

// Cinco estrellas con relleno proporcional a la nota. Decorativas: la nota va
// también en texto.
export function Stars({
  rating,
  className = "size-4",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span className="inline-flex shrink-0 gap-0.5" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <svg key={i} viewBox="0 0 24 24" className={className}>
            <path d={PATH} className="fill-white/20" />
            {fill > 0 ? (
              <path
                d={PATH}
                className="fill-orange-400"
                style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}
              />
            ) : null}
          </svg>
        );
      })}
    </span>
  );
}
