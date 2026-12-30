"use client";

import { useDictionary } from "components/i18n/locale-context";

export default function Error({ reset }: { reset: () => void }) {
  const t = useDictionary();

  return (
    <div className="mx-2.5 mt-28 mb-12 flex max-w-xl flex-col rounded-[24px] bg-panel p-8 sm:mx-auto md:p-12">
      <h2 className="text-3xl font-semibold tracking-[-0.045em]">
        {t.error.title}
      </h2>
      <p className="my-2">{t.error.message}</p>
      <button
        className="mx-auto mt-4 flex w-full items-center justify-center rounded-full bg-orange-600 p-4 font-medium text-white transition-colors hover:bg-orange-500"
        onClick={() => reset()}
      >
        {t.error.retry}
      </button>
    </div>
  );
}
