// Carga (o borra) datos de ejemplo en los EMULADORES locales. Nunca corre contra un proyecto real.
//
//   npm run seed:demo              carga lo que falte (no pisa nada existente)
//   npm run seed:demo -- --borrar  borra los datos de ejemplo
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

import { BANK, CATEGORIES, CHART, PRODUCTS, SHIPPING, SIZES, TEAMS } from "./demo-data.mjs";
import { shirtImage } from "./demo-image.mjs";

const projectId = process.env.FIREBASE_PROJECT_ID ?? "";
const hosts = [process.env.FIRESTORE_EMULATOR_HOST, process.env.FIREBASE_STORAGE_EMULATOR_HOST];
const local = (host) => /^(127\.0\.0\.1|localhost):\d+$/.test(host ?? "");
if (!projectId.startsWith("demo-") || !hosts.every(local)) {
  console.error("Este comando solo corre contra los emuladores locales (proyecto «demo-…»).");
  process.exit(1);
}

initializeApp({ projectId });
const db = getFirestore();
const bucket = getStorage().bucket(
  process.env.FIREBASE_STORAGE_BUCKET ?? `${projectId}.firebasestorage.app`,
);
const stamp = () => ({
  createdAt: FieldValue.serverTimestamp(),
  updatedAt: FieldValue.serverTimestamp(),
});

/** Crea solo si no existe. Devuelve true si lo creó. */
async function createIfMissing(path, data) {
  const ref = db.doc(path);
  if ((await ref.get()).exists) return false;
  await ref.create({ ...data, ...stamp() });
  return true;
}

async function seedProduct(item) {
  if ((await db.doc(`products/${item.id}`).get()).exists) return false;
  const { buffer, blurDataUrl } = await shirtImage(item.color, item.stripe, item.year);
  const storagePath = `products/${item.id}/ejemplo.webp`;
  await bucket.file(storagePath).save(buffer, { contentType: "image/webp", resumable: false });

  const category = item.team === "ejemplo-seleccion" ? "ejemplo-selecciones" : "ejemplo-clubes";
  const variants = SIZES.map((size, i) => ({
    id: `v-${size.id}`,
    sizeId: size.id,
    optionLabel: null,
    sku: `${item.id.toUpperCase().slice(0, 30)}-${size.label}`,
    priceOverride: null,
    isActive: true,
    stock: item.stock[i],
  }));
  const batch = db.batch();
  batch.create(db.doc(`products/${item.id}`), {
    slug: item.id,
    name: item.name,
    description: "Producto de ejemplo para probar la tienda. No está a la venta.",
    features: ["Dato de ejemplo"],
    categoryId: category,
    categorySlug: category,
    teamId: item.team,
    teamName: TEAMS.find((t) => t.id === item.team).name,
    seasonId: `ejemplo-${item.year}`,
    seasonLabel: String(item.year),
    decade: Math.floor(item.year / 10) * 10,
    brandId: null,
    brandName: null,
    kitType: item.kitType,
    sizeChartId: CHART.id,
    price: item.price,
    compareAtPrice: item.compareAtPrice ?? null,
    minPrice: item.price,
    status: "published",
    isFeatured: item.isFeatured ?? false,
    featuredOrder: null,
    isNew: item.isNew ?? false,
    lowStockThreshold: null,
    seoTitle: null,
    seoDescription: null,
    images: [
      {
        id: "ejemplo",
        storagePath,
        alt: `${item.name} (imagen de ejemplo)`,
        sortOrder: 0,
        width: 1200,
        height: 1500,
        blurDataUrl,
      },
    ],
    variants,
    totalStock: variants.reduce((sum, v) => sum + v.stock, 0),
    publishedAt: FieldValue.serverTimestamp(),
    archivedAt: null,
    ...stamp(),
  });
  for (const v of variants.filter((x) => x.stock > 0)) {
    batch.create(db.collection("inventoryMovements").doc(), {
      productId: item.id,
      variantId: v.id,
      kind: "restock",
      quantity: v.stock,
      stockAfter: v.stock,
      orderId: null,
      note: "Stock inicial (ejemplo)",
      createdBy: "seed-demo",
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
  return true;
}

async function seed() {
  for (const { id, ...size } of SIZES)
    await createIfMissing(`sizes/${id}`, { ...size, group: "adult" });
  for (const { id, ...c } of CATEGORIES) {
    await createIfMissing(`categories/${id}`, {
      ...c,
      slug: id,
      description: null,
      parentId: null,
      showInNav: true,
      isActive: true,
    });
  }
  for (const { id, ...t } of TEAMS) {
    await createIfMissing(`teams/${id}`, {
      ...t,
      slug: id,
      shortName: null,
      country: null,
      isActive: true,
    });
  }
  for (const { year } of PRODUCTS) {
    await createIfMissing(`seasons/ejemplo-${year}`, {
      label: String(year),
      startYear: year,
      endYear: null,
    });
  }
  const { id: chartId, ...chart } = CHART;
  await createIfMissing(`sizeCharts/${chartId}`, chart);
  for (const { id, ...s } of SHIPPING) {
    await createIfMissing(`shippingMethods/${id}`, {
      ...s,
      description: null,
      freeOverAmount: null,
      isActive: true,
    });
  }
  const bank = await createIfMissing("settings/bankTransfer", BANK);

  let created = 0;
  for (const item of PRODUCTS) if (await seedProduct(item)) created += 1;
  console.log(
    `Productos de ejemplo creados: ${created} (ya existían: ${PRODUCTS.length - created}).`,
  );
  if (!bank && (await db.doc("settings/bankTransfer").get()).get("alias") !== BANK.alias) {
    console.log("Ya había datos bancarios cargados: no se tocaron.");
  }
  console.log(
    "Si la tienda sigue vacía, esperá 5 minutos o reiniciá «npm run dev» (caché del catálogo).",
  );
}

async function remove() {
  for (const item of PRODUCTS) {
    const movements = await db
      .collection("inventoryMovements")
      .where("productId", "==", item.id)
      .get();
    await Promise.all(movements.docs.map((d) => d.ref.delete()));
    await bucket.file(`products/${item.id}/ejemplo.webp`).delete({ ignoreNotFound: true });
    await db.doc(`products/${item.id}`).delete();
  }
  const paths = [
    ...CATEGORIES.map((c) => `categories/${c.id}`),
    ...TEAMS.map((t) => `teams/${t.id}`),
    ...PRODUCTS.map((p) => `seasons/ejemplo-${p.year}`),
    ...SHIPPING.map((s) => `shippingMethods/${s.id}`),
    `sizeCharts/${CHART.id}`,
  ];
  await Promise.all(paths.map((path) => db.doc(path).delete()));
  // Los datos bancarios solo se borran si siguen siendo los de ejemplo.
  const bank = await db.doc("settings/bankTransfer").get();
  if (bank.get("alias") === BANK.alias) await bank.ref.delete();
  console.log("Datos de ejemplo borrados. Los talles S a XL y los pedidos de prueba quedan.");
}

await (process.argv.includes("--borrar") ? remove() : seed());
