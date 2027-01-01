import { getPublishedPosts } from "lib/blog/queries";
import { locales, type Locale } from "lib/i18n/config";
import {
  browsePath,
  categoryPath,
  homePath,
  languageAlternates,
  pagePath,
  privacyPath,
  productPath,
  returnsPath,
} from "lib/i18n/routes";
import { RETURNS_UPDATED_AT } from "lib/i18n/returns-policy";
import {
  getAllProductsForSitemap,
  getCollections,
  getPages,
} from "lib/shopify";
import { baseUrl, validateEnvironmentVariables } from "lib/utils";
import { MetadataRoute } from "next";

type Route = MetadataRoute.Sitemap[number];

// Regenerate hourly (ISR) instead of on every request. The underlying Shopify
// data is cached with `"use cache"` and invalidated by the product/collection
// webhooks, so new products still appear promptly — but a momentary Shopify
// hiccup no longer turns a live request into a 500 ("couldn't fetch" in GSC).
export const revalidate = 3600;

// One entry per language, each listing all its alternates (itself included):
// that's the reciprocity hreflang needs.
function localized(
  path: (locale: Locale) => string,
  lastModified?: string,
): Route[] {
  const url = (locale: Locale) =>
    `${baseUrl}${path(locale)}`.replace(/\/$/, "");
  const alternates = { languages: languageAlternates(url) };
  return locales.map((locale) => ({
    url: url(locale),
    lastModified,
    alternates,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  validateEnvironmentVariables();

  const routesMap = [
    ...localized(homePath, new Date().toISOString()),
    ...localized(returnsPath, new Date(RETURNS_UPDATED_AT).toISOString()),
    ...localized(privacyPath),
  ];

  const collectionsPromise = getCollections().then((collections) =>
    collections
      // `frontpage` es una colección técnica de Shopify (thin content, va con
      // noindex); las `hidden-*` ya las filtra getCollections().
      .filter((collection) => collection.handle !== "frontpage")
      .flatMap((collection) =>
        // handle "" is the synthetic "All" entry → the browse hub.
        collection.handle === ""
          ? localized(browsePath, collection.updatedAt)
          : localized(
              (locale) => categoryPath(locale, collection.handle),
              collection.updatedAt,
            ),
      ),
  );

  const productsPromise = getAllProductsForSitemap().then((products) =>
    products.flatMap((product) =>
      localized(
        (locale) => productPath(locale, product.handle),
        product.updatedAt,
      ),
    ),
  );

  const pagesPromise = getPages().then((pages) =>
    pages
      // Una página sin texto (hoy, «Contacto») no aporta nada al índice, y
      // menos repetida en cada idioma.
      .filter((page) => page.body.trim())
      .flatMap((page) =>
        localized((locale) => pagePath(locale, page.handle), page.updatedAt),
      ),
  );

  // Blog solo en español: una única URL canónica por entrada, sin alternativas.
  const blogPromise = getPublishedPosts().then((posts): Route[] => [
    ...(posts.length > 0
      ? [{ url: `${baseUrl}/blog`, lastModified: new Date().toISOString() }]
      : []),
    ...posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updated_at,
    })),
  ]);

  let fetchedRoutes: Route[] = [];

  try {
    fetchedRoutes = (
      await Promise.all([
        collectionsPromise,
        productsPromise,
        pagesPromise,
        blogPromise,
      ])
    ).flat();
  } catch (error) {
    throw JSON.stringify(error, null, 2);
  }

  return [...routesMap, ...fetchedRoutes];
}
