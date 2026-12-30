"use client";

import type { Locale } from "lib/i18n/config";
import type { ClientDictionary } from "lib/i18n/dictionaries";
import { createContext, useContext, type ReactNode } from "react";

type LocaleValue = { locale: Locale; dictionary: ClientDictionary };

const LocaleContext = createContext<LocaleValue | null>(null);

// El diccionario llega del layout (servidor) por props: así el navegador solo
// descarga los textos de su idioma y no los de los siete.
export function LocaleProvider({
  locale,
  dictionary,
  children,
}: LocaleValue & { children: ReactNode }) {
  return (
    <LocaleContext.Provider value={{ locale, dictionary }}>
      {children}
    </LocaleContext.Provider>
  );
}

function useLocaleContext(): LocaleValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale/useDictionary need <LocaleProvider>");
  return value;
}

export function useLocale(): Locale {
  return useLocaleContext().locale;
}

export function useDictionary(): ClientDictionary {
  return useLocaleContext().dictionary;
}
