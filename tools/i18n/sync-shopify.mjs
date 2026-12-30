#!/usr/bin/env node
/**
 * sync-shopify.mjs — Idiomas de la tienda en Shopify (IT, PT, FR, NL, DE).
 *
 *  1. Activa los idiomas en Shopify (sin publicar) en todos los dominios.
 *  2. Registra las traducciones de translations.mjs: productos (título,
 *     descripción, tipo, meta description), color (filtro), alt de las fotos,
 *     colecciones, etiquetas de filtros y página de contacto.
 *  3. Publica los idiomas. Va al final para que nunca se vea contenido a medias;
 *     sin publicar, la Storefront API y el checkout responden en español.
 *
 * Idempotente. Volver a pasarlo al crear un producto o cambiar un texto en
 * español (Shopify marca entonces la traducción como desactualizada).
 *
 *   node tools/i18n/sync-shopify.mjs --dry-run
 *   node tools/i18n/sync-shopify.mjs
 *
 * Permisos: `shopify store auth --store ars0a5-xx.myshopify.com --scopes
 * read_products,write_products,read_locales,write_locales,read_translations,
 * write_translations,read_markets,write_markets,read_content`
 */
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  LOCALES,
  collectionCopy,
  colorLabel,
  contactTitle,
  filterLabel,
  productCopy,
} from "./translations.mjs";

const run = promisify(execFile);
const STORE = "ars0a5-xx.myshopify.com";
const DRY = process.argv.includes("--dry-run");
const TMP = await mkdtemp(path.join(tmpdir(), "pj-i18n-"));
const warnings = [];

async function gql(query, variables = {}, { mutation = false } = {}) {
  const [qf, vf, of] = ["q.graphql", "v.json", "o.json"].map((f) =>
    path.join(TMP, f),
  );
  await rm(of, { force: true });
  await writeFile(qf, query);
  await writeFile(vf, JSON.stringify(variables));
  const args = ["store", "execute", "--store", STORE, "--json"];
  args.push("--query-file", qf, "--variable-file", vf, "--output-file", of);
  if (mutation) args.push("--allow-mutations");
  let failure = "";
  try {
    await run("shopify", args, { maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    failure = `${e.stderr ?? ""}${e.stdout ?? ""}`.slice(-1500);
  }
  const raw = await readFile(of, "utf8").catch(() => {
    throw new Error(`Shopify no devolvió datos: ${failure}`);
  });
  const json = JSON.parse(raw);
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  const data = json.data ?? json;
  for (const [name, result] of Object.entries(data)) {
    if (result?.userErrors?.length)
      throw new Error(`${name}: ${JSON.stringify(result.userErrors)}`);
  }
  return data;
}

const TRANSLATABLE = LOCALES.map(
  (l, i) => `l${i}: translations(locale:"${l}"){ key value outdated }`,
).join(" ");

// Trabajo pendiente: `copyFor(locale, source)` → { key: valor traducido }. Se
// acumula y se resuelve en lotes, porque cada llamada al CLI cuesta ~1 s.
const jobs = [];
const register = (id, label, copyFor) => jobs.push({ id, label, copyFor });

const chunks = (list, size) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) =>
    list.slice(i * size, (i + 1) * size),
  );

function pendingTranslations({ label, copyFor }, resource) {
  const source = Object.fromEntries(
    resource.translatableContent.map((c) => [c.key, c]),
  );
  return LOCALES.flatMap((locale, i) =>
    Object.entries(copyFor(locale, source) ?? {}).flatMap(([key, value]) => {
      if (!value) {
        warnings.push(`${label}: sin traducción ${locale} de «${key}»`);
        return [];
      }
      const translatableContentDigest = source[key]?.digest;
      if (!translatableContentDigest) return [];
      const current = resource[`l${i}`].find((t) => t.key === key);
      if (current?.value === value && !current.outdated) return [];
      return [{ locale, key, value, translatableContentDigest }];
    }),
  );
}

async function flush() {
  const resources = new Map();
  for (const batch of chunks(jobs, 40)) {
    const data = await gql(
      `query($ids:[ID!]!){ translatableResourcesByIds(resourceIds:$ids, first:40){ nodes{ resourceId translatableContent{ key value digest } ${TRANSLATABLE} } } }`,
      { ids: batch.map((job) => job.id) },
    );
    for (const node of data.translatableResourcesByIds.nodes)
      resources.set(node.resourceId, node);
  }

  const writes = [];
  for (const job of jobs) {
    const resource = resources.get(job.id);
    if (!resource) {
      warnings.push(`${job.label}: Shopify no lo da como traducible`);
      continue;
    }
    const translations = pendingTranslations(job, resource);
    if (!translations.length) continue;
    console.log(`${job.label}: ${translations.length} traducciones`);
    writes.push({ id: job.id, translations });
  }
  console.log(
    `${jobs.length} recursos, ${jobs.length - writes.length} sin cambios`,
  );
  if (DRY) return;

  for (const batch of chunks(writes, 10)) {
    const vars = batch.map((_, i) => `$id${i}:ID!,$t${i}:[TranslationInput!]!`);
    const calls = batch.map(
      (_, i) =>
        `m${i}: translationsRegister(resourceId:$id${i},translations:$t${i}){ userErrors{ field message } }`,
    );
    await gql(
      `mutation(${vars.join(",")}){ ${calls.join(" ")} }`,
      Object.fromEntries(
        batch.flatMap(({ id, translations }, i) => [
          [`id${i}`, id],
          [`t${i}`, translations],
        ]),
      ),
      { mutation: true },
    );
  }
}

try {
  // 1) Activar
  const { shopLocales, webPresences } = await gql(
    `{ shopLocales{ locale published } webPresences(first:20){ nodes{ id } } }`,
  );
  const published = new Map(shopLocales.map((l) => [l.locale, l.published]));
  const presences = webPresences.nodes.map((p) => p.id);
  for (const locale of LOCALES.filter((l) => !published.has(l))) {
    console.log(`Activar ${locale}`);
    if (DRY) continue;
    await gql(
      `mutation($locale:String!,$ids:[ID!]){ shopLocaleEnable(locale:$locale,marketWebPresenceIds:$ids){ userErrors{ field message } } }`,
      { locale, ids: presences },
      { mutation: true },
    );
  }

  // 2) Traducciones
  const { products, collections, pages, translatableResources } = await gql(`{
    products(first:100, query:"status:active"){ nodes{
      id handle title color: metafield(namespace:"custom", key:"color"){ id value }
      media(first:20){ nodes{ id alt mediaContentType } } } }
    collections(first:50){ nodes{ id handle } }
    pages(first:20){ nodes{ id handle } }
    translatableResources(resourceType:FILTER, first:50){ nodes{ resourceId } } }`);

  for (const { resourceId } of translatableResources.nodes)
    register(resourceId, "Filtro", (locale, source) => ({
      label: filterLabel(locale, source.label?.value),
    }));
  for (const { id, handle } of collections.nodes)
    if (collectionCopy(LOCALES[0], handle))
      register(id, handle, (locale) => collectionCopy(locale, handle));
  for (const { id, handle } of pages.nodes)
    if (handle === "contact")
      register(id, handle, (locale) => ({ title: contactTitle(locale) }));

  for (const p of products.nodes) {
    const color = p.color?.value;
    const copy = (locale) => productCopy(locale, p.handle, color);
    if (!copy(LOCALES[0])) {
      warnings.push(`${p.handle}: color «${color}» sin traducir, me lo salto`);
      continue;
    }
    register(p.id, p.handle, (locale) => copy(locale).fields);
    register(p.color.id, `${p.handle} · color`, (locale) => ({
      value: colorLabel(locale, color),
    }));
    for (const media of p.media.nodes)
      if (media.mediaContentType === "IMAGE" && media.alt)
        register(media.id, `${p.handle} · «${media.alt}»`, (locale) => ({
          alt: copy(locale).alt(media.alt),
        }));
  }

  await flush();

  // 3) Publicar
  for (const locale of LOCALES.filter((l) => !published.get(l))) {
    console.log(`Publicar ${locale}`);
    if (DRY) continue;
    await gql(
      `mutation($locale:String!,$input:ShopLocaleInput!){ shopLocaleUpdate(locale:$locale,shopLocale:$input){ userErrors{ field message } } }`,
      { locale, input: { published: true } },
      { mutation: true },
    );
  }
} finally {
  await rm(TMP, { recursive: true, force: true });
}

for (const w of warnings) console.warn(`⚠ ${w}`);
console.log(DRY ? "\nDry run: no se ha tocado nada." : "\nHecho.");
