"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { GridTileImage } from "components/grid/tile";
import { useDictionary } from "components/i18n/locale-context";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function Gallery({
  images,
}: {
  images: { src: string; altText: string }[];
}) {
  const searchParams = useSearchParams();
  const t = useDictionary();
  const trackRef = useRef<HTMLDivElement>(null);
  const [imageIndex, setImageIndex] = useState(0);

  const showImage = (index: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    track?.scrollTo({ left: index * track.clientWidth, behavior });
  };

  // Enlaces antiguos con ?image=N siguen abriendo esa foto.
  const initialIndex = Number(searchParams.get("image")) || 0;
  useEffect(() => {
    if (initialIndex > 0) showImage(initialIndex, "instant");
  }, [initialIndex]);

  const nextImageIndex = imageIndex + 1 < images.length ? imageIndex + 1 : 0;
  const previousImageIndex =
    imageIndex === 0 ? images.length - 1 : imageIndex - 1;

  const buttonClassName =
    "h-full rounded-full px-5 transition-colors hover:text-orange-400 flex items-center justify-center";

  return (
    <div>
      <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-cell">
        {/* Carril con scroll-snap: en móvil las fotos se pasan con el dedo. */}
        <div
          ref={trackRef}
          onScroll={(e) => {
            const { scrollLeft, clientWidth } = e.currentTarget;
            if (clientWidth)
              setImageIndex(Math.round(scrollLeft / clientWidth));
          }}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, index) => (
            <div
              key={image.src}
              className="relative h-full w-full flex-none snap-center snap-always"
            >
              <Image
                className="object-contain"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt={image.altText}
                src={image.src}
                draggable={false}
                priority={index === 0}
                // Las vecinas, ya cargadas: al deslizar no aparece un hueco.
                loading={
                  index === 0
                    ? undefined
                    : Math.abs(index - imageIndex) <= 1
                      ? "eager"
                      : "lazy"
                }
              />
            </div>
          ))}
        </div>

        {images.length > 1 ? (
          <div className="absolute right-3 bottom-3 hidden md:flex">
            <div className="flex h-11 items-center rounded-full bg-black/65 text-white backdrop-blur-md">
              <button
                type="button"
                onClick={() => showImage(previousImageIndex)}
                aria-label={t.product.previousImage}
                className={buttonClassName}
              >
                <ArrowLeftIcon className="h-5" />
              </button>
              <div className="h-4 w-px bg-white/30"></div>
              <button
                type="button"
                onClick={() => showImage(nextImageIndex)}
                aria-label={t.product.nextImage}
                className={buttonClassName}
              >
                <ArrowRightIcon className="h-5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul className="mt-2 grid grid-cols-5 gap-2 p-1">
          {images.map((image, index) => {
            const isActive = index === imageIndex;

            return (
              <li key={image.src} className="aspect-square">
                <button
                  type="button"
                  aria-current={isActive || undefined}
                  onClick={() => showImage(index)}
                  aria-label={t.product.selectImage}
                  className="h-full w-full rounded-[22px]"
                >
                  <GridTileImage
                    alt={image.altText}
                    src={image.src}
                    width={160}
                    height={160}
                    active={isActive}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
