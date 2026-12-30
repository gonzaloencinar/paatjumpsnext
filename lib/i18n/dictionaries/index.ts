import type { Locale } from "../config";
import { de } from "./de";
import { en } from "./en";
import { es, type Dictionary } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { nl } from "./nl";
import { pt } from "./pt";

export type { Dictionary };

// Lo que necesitan los componentes de cliente: todo menos las FAQs, que solo se
// pintan en el servidor.
export type ClientDictionary = Omit<Dictionary, "collectionFaqs">;

const dictionaries: Record<Locale, Dictionary> = { es, en, it, pt, fr, nl, de };

// Solo para componentes de servidor. En cliente, useDictionary(): importar esto
// desde un "use client" metería los siete idiomas en el JavaScript del navegador.
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.es;
}

export function getClientDictionary(locale: Locale): ClientDictionary {
  const { collectionFaqs: _, ...rest } = getDictionary(locale);
  return rest;
}
