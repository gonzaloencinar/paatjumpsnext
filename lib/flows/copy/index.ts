import type { FlowLocale } from "@/convex/lib/flowDefs";
import type { Locale } from "@/lib/i18n/config";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { nl } from "./nl";
import { pt } from "./pt";
import type { FlowCopy } from "./types";

export type { EmailText, FlowCopy } from "./types";

// Los idiomas de los emails son los de la tienda: si se añade uno a
// lib/i18n/config.ts, esto deja de compilar hasta que tenga sus textos.
export const FLOW_COPY: Record<Locale, FlowCopy> = {
  es,
  en,
  it,
  pt,
  fr,
  nl,
  de,
};

// Y Convex (convex/lib/flowDefs.ts) tiene que conocer los mismos.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
export const LOCALES_IN_SYNC: Same<Locale, FlowLocale> = true;
