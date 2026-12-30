"use client";

import { PauseIcon, PlayIcon } from "@heroicons/react/24/solid";
import { reelUrl } from "lib/authority";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Tira de reels. Los clips no se descargan hasta que asoman en pantalla y se
 * paran al salir; con "reducir movimiento" se queda el póster hasta que se
 * pulse reproducir.
 */
export function AuthorityReels({
  reels,
  labels,
}: {
  reels: string[];
  labels: { intro: string; watch: string; pause: string; play: string };
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    const videos = Array.from(listRef.current?.querySelectorAll("video") ?? []);
    if (!playing) {
      videos.forEach((video) => video.pause());
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          const video = target as HTMLVideoElement;
          // play() se rechaza en modo ahorro de batería: se queda el póster.
          if (isIntersecting) video.play().catch(() => {});
          else video.pause();
        }
      },
      { threshold: 0.35 },
    );
    videos.forEach((video) => observer.observe(video));
    return () => observer.disconnect();
  }, [playing]);

  const Icon = playing ? PauseIcon : PlayIcon;

  return (
    <>
      <div className="mt-8 mb-4 flex items-center justify-between gap-4">
        <p className="text-[15px] text-pretty text-white/80">{labels.intro}</p>
        <button
          type="button"
          aria-label={playing ? labels.pause : labels.play}
          onClick={() => setPlaying(!playing)}
          className="grid size-11 flex-none place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/15"
        >
          <Icon className="size-4" />
        </button>
      </div>
      <ul
        ref={listRef}
        className="-mx-2 flex snap-x scroll-px-2 gap-1.5 overflow-x-auto px-2 [scrollbar-width:none] md:-mx-6 md:scroll-px-6 md:gap-2.5 md:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0"
      >
        {reels.map((id, i) => (
          <li
            key={id}
            className="w-[56vw] max-w-[240px] flex-none snap-start lg:w-auto lg:max-w-none"
          >
            <a
              href={reelUrl(id)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${labels.watch} (${i + 1}/${reels.length})`}
              className="group relative block aspect-9/16 overflow-hidden rounded-[16px] bg-cell md:rounded-[20px]"
            >
              <Image
                src={`/reels/${id}.webp`}
                alt=""
                fill
                sizes="(min-width: 1024px) 16vw, 240px"
                className="object-cover"
              />
              <video
                src={`/reels/${id}.mp4`}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden
                tabIndex={-1}
                className="absolute inset-0 size-full object-cover"
              />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
