"use client";

import { useDictionary, useLocale } from "components/i18n/locale-context";
import { homePath } from "lib/i18n/routes";
import Link from "next/link";

export default function NotFound() {
  const locale = useLocale();
  const t = useDictionary();

  return (
    <div className="mx-2.5 mt-28 mb-12 flex max-w-xl flex-col rounded-[24px] bg-panel p-8 sm:mx-auto md:p-12">
      <h2 className="text-3xl font-semibold tracking-[-0.045em]">
        {t.notFound.title}
      </h2>
      <p className="my-2">{t.notFound.message}</p>
      <Link
        href={homePath(locale)}
        className="mx-auto mt-4 flex w-full items-center justify-center rounded-full bg-orange-600 p-4 font-medium text-white transition-colors hover:bg-orange-500"
      >
        {t.notFound.cta}
      </Link>
    </div>
  );
}
