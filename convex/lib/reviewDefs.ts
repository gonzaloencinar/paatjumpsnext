// Reseñas de producto: lo que comparten Convex y Next. Módulo puro, sin
// imports. Ver docs/resenas.md.

export const REVIEW_MIN_BODY = 20;
export const REVIEW_MAX_BODY = 2000;
export const REVIEW_MAX_TITLE = 100;
export const REVIEW_MAX_AUTHOR = 40;

// Cada color es un producto aparte en Shopify, pero la comba es la misma: las
// reseñas se comparten entre todos los colores del modelo.
const FAMILIES = ["comba-segmentada", "comba-pvc"];

export function reviewFamily(handle: string): string {
  return (
    FAMILIES.find((f) => handle === f || handle.startsWith(`${f}-`)) ?? handle
  );
}

// Nombre público por defecto: el de pila, sin mayúsculas gritadas ("MARCOS").
export function publicName(firstName: string | null | undefined) {
  const first = firstName?.trim().split(/\s+/)[0] ?? "";
  return first && first === first.toUpperCase()
    ? first[0] + first.slice(1).toLowerCase()
    : first;
}

export type PublicReview = {
  id: string;
  rating: number;
  title: string | null; // siempre el texto original
  body: string;
  author: string;
  productHandle: string;
  createdAt: number;
  // Traducción automática al idioma de la página, si se escribió en otro.
  translated: { title: string | null; body: string } | null;
};

export type ProductReviews = {
  count: number;
  average: number;
  distribution: number[]; // cuántas de 1, 2, 3, 4 y 5 estrellas
  reviews: PublicReview[];
};

// Lo que sale en el archivo de reseñas de Google (app/feeds/google-reviews.xml).
export type FeedReview = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  lang: string | null;
  productHandle: string;
  createdAt: number;
};
