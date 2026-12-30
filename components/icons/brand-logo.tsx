"use client";

// El logo de la tienda, renderizado en cliente a propósito. Desde un componente
// de servidor, su <path> (enorme) viaja en un chunk aparte y puede suspender
// como hijo directo del <svg>, lo que provoca un hydration mismatch
// intermitente. icons/logo sigue siendo neutro porque lo usa opengraph-image.
export { default } from "./logo";
