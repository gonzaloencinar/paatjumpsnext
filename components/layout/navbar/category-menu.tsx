"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { PillArrow, pillClass, PillLabel } from "components/pill";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import { browsePath } from "lib/i18n/routes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type CategoryMenuItem = {
  title: string;
  path: string;
  handle: string;
  description?: string;
};

export default function CategoryMenu({
  categories,
  allHref,
}: {
  categories: CategoryMenuItem[];
  allHref?: string;
}) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useDictionary();
  const allRopesHref = allHref ?? browsePath(locale);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openMenu = () => {
    cancelClose();
    setOpen(true);
  };
  // Small delay so moving the cursor between the trigger and the panel
  // doesn't flicker the menu closed.
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  // Close when navigating to a new route.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on Escape.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => cancelClose(), []);

  if (!categories.length) return null;

  return (
    <div
      ref={wrapperRef}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      onBlur={(event) => {
        if (!wrapperRef.current?.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onFocus={openMenu}
        className={clsx(
          "flex h-[38px] items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-white transition-colors",
          open ? "bg-white/10" : "hover:bg-white/10",
        )}
      >
        {t.nav.viewRopes}
        <ChevronDownIcon
          className={clsx(
            "h-3 w-3 stroke-2 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {/* Positioned against the nav pill, so it matches its width. The transparent
          top padding (plus the close delay) bridges the gap to the trigger. */}
      <div
        className={clsx(
          "absolute inset-x-0 top-full z-50 pt-3",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          className={clsx(
            "origin-top rounded-[24px] bg-panel p-2 shadow-2xl ring-6 shadow-black/60 ring-[#292524] transition-all duration-300 ease-(--ease-out-expo)",
            open
              ? "translate-y-0 scale-100 opacity-100"
              : "-translate-y-1 scale-[0.98] opacity-0",
          )}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
            {/* Category list */}
            <div className="sm:col-span-3">
              <p className="px-3 pb-1 pt-2 text-[13px] text-white/60">
                {t.nav.ourRopes}
              </p>
              <ul>
                {categories.map((category, index) => (
                  <li key={category.handle || category.path}>
                    <Link
                      href={category.path}
                      prefetch={true}
                      className="group/item flex items-start gap-3 rounded-[16px] p-3 transition-colors hover:bg-cell"
                    >
                      <span className="mt-0.5 text-xs tabular-nums text-orange-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold tracking-tight text-white transition-colors group-hover/item:text-orange-400">
                          {category.title}
                        </span>
                        {category.description ? (
                          <span className="mt-0.5 line-clamp-2 block text-sm text-white/60">
                            {category.description}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* "View all" featured promo */}
            <div className="sm:col-span-2">
              <Link
                href={allRopesHref}
                prefetch={true}
                className="group/pill glow-brand grain relative flex h-full flex-col justify-between overflow-hidden rounded-[16px] p-5 text-white"
              >
                <div className="relative">
                  <p className="text-[13px] text-white/80">
                    {t.nav.fullCatalog}
                  </p>
                  <p className="mt-2 text-2xl font-semibold leading-[1.1] tracking-[-0.04em]">
                    {t.nav.notSureWhich}
                  </p>
                  <p className="mt-1 text-sm text-white/80">
                    {t.nav.exploreAll}
                  </p>
                </div>
                <span
                  className={pillClass(
                    "white",
                    "relative z-10 mt-5 self-start",
                  )}
                >
                  <PillLabel>{t.nav.viewAllRopes}</PillLabel>
                  <PillArrow className="bg-neutral-950 text-white" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
