"use client";

import { Dialog, Transition } from "@headlessui/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Fragment, Suspense, useEffect, useState } from "react";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import { PillArrow, pillClass, PillLabel } from "components/pill";
import { browsePath } from "lib/i18n/routes";
import type { CategoryMenuItem } from "./category-menu";
import { LanguageLinks } from "./language-switcher";
import Search, { SearchSkeleton } from "./search";

export default function MobileMenu({
  categories = [],
}: {
  categories?: CategoryMenuItem[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useDictionary();
  const [isOpen, setIsOpen] = useState(false);
  const openMobileMenu = () => setIsOpen(true);
  const closeMobileMenu = () => setIsOpen(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, searchParams]);

  return (
    <>
      <button
        onClick={openMobileMenu}
        aria-label={t.nav.openMenu}
        className="flex h-[42px] w-12 flex-col items-center justify-center gap-[5px] rounded-full text-white md:hidden"
      >
        <span className="h-0.5 w-[18px] rounded-full bg-current" />
        <span className="h-0.5 w-[18px] rounded-full bg-current" />
      </button>
      <Transition show={isOpen}>
        <Dialog onClose={closeMobileMenu} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="opacity-0 backdrop-blur-none"
            enterTo="opacity-100 backdrop-blur-[.5px]"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="opacity-100 backdrop-blur-[.5px]"
            leaveTo="opacity-0 backdrop-blur-none"
          >
            <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="-translate-y-4 opacity-0"
            enterTo="translate-y-0 opacity-100"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="translate-y-0 opacity-100"
            leaveTo="-translate-y-4 opacity-0"
          >
            <Dialog.Panel className="fixed inset-x-2.5 top-2.5 max-h-[calc(100svh-20px)] overflow-y-auto rounded-[24px] bg-panel text-white shadow-2xl">
              <div className="p-3">
                <button
                  className="mb-3 ml-auto flex h-11 w-11 items-center justify-center rounded-full bg-cell text-white"
                  onClick={closeMobileMenu}
                  aria-label={t.nav.closeMenu}
                >
                  <XMarkIcon className="h-5" />
                </button>

                <div className="mb-4 w-full">
                  <Suspense fallback={<SearchSkeleton />}>
                    <Search />
                  </Suspense>
                </div>
                {categories.length ? (
                  <div className="mt-2 w-full">
                    <p className="mb-1 px-3 text-[13px] text-white/60">
                      {t.nav.categories}
                    </p>
                    <ul className="flex w-full flex-col">
                      {categories.map((category) => (
                        <li key={category.handle || category.path}>
                          <Link
                            href={category.path}
                            className="block rounded-[16px] px-3 py-3 text-2xl font-semibold tracking-[-0.04em] text-white transition-colors hover:bg-cell hover:text-orange-400"
                            prefetch={true}
                            onClick={closeMobileMenu}
                          >
                            {category.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={browsePath(locale)}
                      prefetch={true}
                      onClick={closeMobileMenu}
                      className={pillClass("brand", "mt-3 w-full")}
                    >
                      <PillLabel>{t.nav.viewAllRopes}</PillLabel>
                      <PillArrow />
                    </Link>
                  </div>
                ) : null}

                <div className="mt-4 w-full">
                  <p className="mb-1 px-3 text-[13px] text-white/60">
                    {t.nav.language}
                  </p>
                  <LanguageLinks
                    onSelect={closeMobileMenu}
                    className="grid grid-cols-2 gap-1"
                  />
                </div>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
}
