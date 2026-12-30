"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { GridTileImage } from "components/grid/tile";
import { useDictionary } from "components/i18n/locale-context";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

export function Gallery({
  images,
}: {
  images: { src: string; altText: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useDictionary();
  const imageIndex = searchParams.has("image")
    ? parseInt(searchParams.get("image")!)
    : 0;

  const updateImage = (index: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("image", index);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const nextImageIndex = imageIndex + 1 < images.length ? imageIndex + 1 : 0;
  const previousImageIndex =
    imageIndex === 0 ? images.length - 1 : imageIndex - 1;

  const buttonClassName =
    "h-full rounded-full px-5 transition-colors hover:text-orange-400 flex items-center justify-center";

  return (
    <form>
      <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-cell">
        {images[imageIndex] && (
          <Image
            className="h-full w-full object-contain"
            fill
            sizes="(min-width: 1024px) 66vw, 100vw"
            alt={images[imageIndex]?.altText as string}
            src={images[imageIndex]?.src as string}
            priority={true}
          />
        )}

        {images.length > 1 ? (
          <div className="absolute right-3 bottom-3 flex">
            <div className="flex h-11 items-center rounded-full bg-black/65 text-white backdrop-blur-md">
              <button
                formAction={() => updateImage(previousImageIndex.toString())}
                aria-label={t.product.previousImage}
                className={buttonClassName}
              >
                <ArrowLeftIcon className="h-5" />
              </button>
              <div className="h-4 w-px bg-white/30"></div>
              <button
                formAction={() => updateImage(nextImageIndex.toString())}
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
                  formAction={() => updateImage(index.toString())}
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
    </form>
  );
}
