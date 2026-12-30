#!/usr/bin/env node
// Crea/actualiza en Shopify los descuentos automáticos de los packs de combas a
// partir de lib/packs.json (la web pinta los mismos números).
//
//   node tools/packs/sync-discounts.mjs           → enseña lo que haría
//   node tools/packs/sync-discounts.mjs --apply   → crea/actualiza (EN VIVO)
//   node tools/packs/sync-discounts.mjs --off     → desactiva los packs
//
// Usa SHOPIFY_ADMIN_API_TOKEN de .env.local (scopes write_discounts y
// read_products). Combinación, verificada contra Shopify:
//   · packs de la misma familia: combinan entre sí (2 segmentadas + 2 PVC)
//   · packs mixtos: NO combinan con otros packs; si lo hicieran se acumularían
//     sobre las mismas combas (2+2 salía a 63,90 € en vez de 81,80 €)
//   · todos combinan con descuentos de pedido (códigos de afiliado, campañas)
import { readFileSync } from "node:fs";
import config, {
  MAX_TIER,
  MIX3_SAVING,
  MIX_SAVING,
  SAVINGS,
} from "../../lib/pack-math.mjs";

const env = { ...process.env };
const envFile = new URL("../../.env.local", import.meta.url);
for (const line of readFileSync(envFile, "utf8").split("\n")) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) env[match[1]] ??= match[2].replace(/^["']|["']$/g, "");
}
const domain = env.SHOPIFY_ADMIN_STORE_DOMAIN ?? "ars0a5-xx.myshopify.com";
const version = env.SHOPIFY_ADMIN_API_VERSION ?? "2026-04";

async function admin(query, variables) {
  const res = await fetch(
    `https://${domain}/admin/api/${version}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": env.SHOPIFY_ADMIN_API_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
    },
  );
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors));
  const payload = Object.values(json.data)[0];
  if (payload?.userErrors?.length) {
    throw new Error(payload.userErrors.map((e) => e.message).join("; "));
  }
  return payload;
}

const euros = (cents) => (cents / 100).toFixed(2);
const { segmentada, pvc } = config.families;
const combines = (productDiscounts) => ({
  orderDiscounts: true,
  productDiscounts,
  shippingDiscounts: true,
});

function basic(title, collections, quantity, saving, stackable) {
  return {
    title,
    kind: "Basic",
    summary: `${quantity}+ combas → −${euros(saving)} €`,
    input: {
      title,
      combinesWith: combines(stackable),
      minimumRequirement: {
        quantity: { greaterThanOrEqualToQuantity: String(quantity) },
      },
      customerGets: {
        value: {
          discountAmount: { amount: euros(saving), appliesOnEachItem: false },
        },
        items: { collections: { add: collections } },
      },
    },
  };
}

// El título lo ve el cliente en el checkout.
const desired = [];
for (const [family, label] of [
  ["segmentada", "segmentadas"],
  ["pvc", "PVC"],
]) {
  for (let n = 2; n <= MAX_TIER; n++) {
    // Si no mejora el tramo anterior, no hace falta otro descuento.
    if (SAVINGS[family][n] <= SAVINGS[family][n - 1]) continue;
    desired.push(
      basic(
        `Pack ${n} combas ${label}`,
        [config.families[family].collectionId],
        n,
        SAVINGS[family][n],
        true,
      ),
    );
  }
}
desired.push(
  basic(
    "Pack 3 combas mixto",
    [segmentada.collectionId, pvc.collectionId],
    3,
    MIX3_SAVING,
    false,
  ),
  {
    title: "Pack segmentada + PVC",
    kind: "Bxgy",
    summary: `1 segmentada + 1 PVC → −${euros(MIX_SAVING)} €`,
    input: {
      title: "Pack segmentada + PVC",
      combinesWith: combines(false),
      usesPerOrderLimit: "1",
      customerBuys: {
        value: { quantity: "1" },
        items: { collections: { add: [segmentada.collectionId] } },
      },
      customerGets: {
        value: {
          discountOnQuantity: {
            quantity: "1",
            effect: { amount: euros(MIX_SAVING) },
          },
        },
        items: { collections: { add: [pvc.collectionId] } },
      },
    },
  },
);

// Las cuentas parten del precio de catálogo: si cambió en Shopify, el precio
// final del pack ya no sería el de lib/packs.json.
for (const { tag, collectionId, unitPrice } of [segmentada, pvc]) {
  const collection = await admin(
    `query($id: ID!) { collection(id: $id) { products(first: 100) { nodes {
      title variants(first: 1) { nodes { price } } } } } }`,
    { id: collectionId },
  );
  for (const product of collection.products.nodes) {
    const price = Number(product.variants.nodes[0].price);
    if (price !== unitPrice) {
      console.error(
        `✗ ${product.title} cuesta ${price} € en Shopify y ${unitPrice} € en lib/packs.json (${tag}). Actualiza el JSON.`,
      );
      process.exit(1);
    }
  }
}

// Tramos creados por este script, incluidos los que ya no hagan falta.
const TIER_TITLE = /^Pack \d+ combas (segmentadas|PVC)$/;
const titles = new Set(desired.map((d) => d.title));
const nodes = await admin(
  `{ automaticDiscountNodes(first: 100) { nodes { id automaticDiscount {
    ... on DiscountAutomaticBasic { title status }
    ... on DiscountAutomaticBxgy { title status } } } } }`,
);
const existing = new Map();
for (const { id, automaticDiscount: d } of nodes.nodes) {
  if (titles.has(d.title) || TIER_TITLE.test(d.title ?? "")) {
    existing.set(d.title, { id, ...d });
  }
}

async function deactivate({ id, title }) {
  await admin(
    `mutation($id: ID!) { discountAutomaticDeactivate(id: $id) {
      userErrors { message } } }`,
    { id },
  );
  console.log(`desactivado  ${title}`);
}

const mode = process.argv[2];
const active = [...existing.values()].filter((d) => d.status === "ACTIVE");
if (mode === "--off") {
  for (const discount of active) await deactivate(discount);
} else {
  for (const { title, kind, summary, input } of desired) {
    const current = existing.get(title);
    const verb = current ? "Update" : "Create";
    if (mode === "--apply") {
      const arg = `automatic${kind}Discount`;
      await admin(
        `mutation(${current ? "$id: ID!, " : ""}$input: DiscountAutomatic${kind}Input!) {
          discountAutomatic${kind}${verb}(${current ? "id: $id, " : ""}${arg}: $input) {
            userErrors { message } } }`,
        current
          ? { id: current.id, input: { ...input, endsAt: null } }
          : { input: { ...input, startsAt: new Date().toISOString() } },
      );
    }
    console.log(
      `${mode === "--apply" ? "hecho" : "pendiente"}  ${verb === "Create" ? "crear     " : "actualizar"}  ${title}: ${summary}`,
    );
  }
  // Un tramo antiguo que ya no toca seguiría rebajando de más.
  for (const discount of active.filter((d) => !titles.has(d.title))) {
    if (mode === "--apply") await deactivate(discount);
    else console.log(`pendiente  desactivar  ${discount.title}`);
  }
  if (mode !== "--apply") console.log("\nNada cambiado. Repite con --apply.");
}
