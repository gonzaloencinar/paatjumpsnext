"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useDictionary, useLocale } from "components/i18n/locale-context";
import { browsePath } from "lib/i18n/routes";
import Form from "next/form";
import { useSearchParams } from "next/navigation";

const INPUT_CLASS =
  "h-11 w-full rounded-full bg-black/25 pl-4 pr-10 text-base text-white placeholder:text-white/60 md:h-[38px] md:text-sm";

export default function Search() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useDictionary();

  return (
    <Form action={browsePath(locale)} className="relative w-full">
      <input
        key={searchParams?.get("q")}
        type="text"
        name="q"
        placeholder={t.nav.searchPlaceholder}
        autoComplete="off"
        defaultValue={searchParams?.get("q") || ""}
        className={INPUT_CLASS}
      />
      <div className="absolute right-0 top-0 pointer-events-none mr-4 flex h-full items-center">
        <MagnifyingGlassIcon className="h-4" />
      </div>
    </Form>
  );
}

export function SearchSkeleton() {
  const t = useDictionary();

  return (
    <form className="relative w-full">
      <input placeholder={t.nav.searchPlaceholder} className={INPUT_CLASS} />
      <div className="absolute right-0 top-0 pointer-events-none mr-4 flex h-full items-center">
        <MagnifyingGlassIcon className="h-4" />
      </div>
    </form>
  );
}
