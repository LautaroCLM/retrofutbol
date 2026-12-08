// Carga (o borra) productos DE PRUEBA en un proyecto real, con las fotos de «img test/».
// Todo lleva el prefijo «prueba-» y la leyenda «de prueba» para borrarlo sin tocar lo que cargues vos.
//
//   node scripts/seed-prueba.mjs            carga lo que falte (no pisa nada existente)
//   node scripts/seed-prueba.mjs --borrar   borra los productos de prueba y sus fotos
//
// Necesita FIREBASE_PROJECT_ID, FIREBASE_SERVICE_ACCOUNT_JSON y las tres CLOUDINARY_*.
// No corre contra los emuladores (para eso está seed:demo).
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

import { cert, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import sharp from "sharp";

const env = process.env;
const missing = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_SERVICE_ACCOUNT_JSON",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
].filter((name) => !env[name]);
if (missing.length) {
  console.error(`Faltan: ${missing.join(", ")}`);
  process.exit(1);
}
if (env.FIRESTORE_EMULATOR_HOST || env.FIREBASE_AUTH_EMULATOR_HOST) {
  console.error("Este comando es para el proyecto real: quitá las variables de los emuladores.");
  process.exit(1);
}

initializeApp({
  projectId: env.FIREBASE_PROJECT_ID,
  credential: cert(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON)),
});
const db = getFirestore();
const stamp = () => ({
  createdAt: FieldValue.serverTimestamp(),
  updatedAt: FieldValue.serverTimestamp(),
});

const SIZES = [
  { id: "s", label: "S", sortOrder: 1 },
  { id: "m", label: "M", sortOrder: 2 },
  { id: "l", label: "L", sortOrder: 3 },
  { id: "xl", label: "XL", sortOrder: 4 },
];
const CATEGORIES = [
  { id: "clubes", name: "Clubes", sortOrder: 1 },
  { id: "selecciones", name: "Selecciones", sortOrder: 2 },
];
const CHART = {
  id: "prueba-molde-clasico",
  name: "Molde clásico (prueba)",
  notes: "Medidas de prueba: reemplazalas por las reales del molde.",
  rows: [
    { sizeId: "s", chestCm: 50, lengthCm: 69 },
    { sizeId: "m", chestCm: 53, lengthCm: 72 },
    { sizeId: "l", chestCm: 56, lengthCm: 74 },
    { sizeId: "xl", chestCm: 59, lengthCm: 77 },
  ],
};
const SHIPPING = [
  {
    id: "prueba-retiro",
    name: "Retiro en persona (prueba)",
    kind: "pickup",
    price: 0,
    etaText: "A coordinar",
    sortOrder: 1,
  },
  {
    id: "prueba-envio",
    name: "Envío a domicilio (prueba)",
    kind: "shipping",
    price: 6500,
    etaText: "3 a 6 días hábiles",
    sortOrder: 2,
  },
];
/** Colección de ejemplo con las dos camisetas del 86. */
const COLLECTION = {
  id: "prueba-mexico-86",
  name: "México 86 (prueba)",
  description: "Colección de prueba: las camisetas del año del Mundial. Reemplazala por una real.",
  productIds: ["prueba-albiceleste-1986", "prueba-banda-roja-1986"],
  sortOrder: 0,
  isActive: true,
};

/** Datos bancarios imposibles de confundir con reales. */
const BANK = {
  holder: "PRUEBA - NO TRANSFERIR",
  bank: null,
  alias: "PRUEBA.NO.TRANSFERIR",
  cbu: "0000000000000000000000",
  cuit: null,
};

/** `stock` en el orden de SIZES (S, M, L, XL). */
const PRODUCTS = [
  {
    id: "prueba-azul-y-oro-1981",
    name: "Azul y Oro '81",
    file: "unnamed.jpg",
    alt: "Camiseta retro azul con franja dorada horizontal y cuello en V",
    category: "clubes",
    year: 1981,
    price: 84500,
    stock: [2, 5, 4, 1],
    isFeatured: true,
  },
  {
    id: "prueba-banda-roja-1986",
    name: "Banda Roja '86",
    file: "unnamed (1).jpg",
    alt: "Camiseta retro blanca con banda roja diagonal",
    category: "clubes",
    year: 1986,
    price: 86000,
    compareAtPrice: 98000,
    stock: [1, 3, 3, 0],
  },
  {
    id: "prueba-albiceleste-1986",
    name: "Albiceleste '86",
    file: "unnamed (2).jpg",
    alt: "Camiseta retro a bastones celestes y blancos con cuello en V",
    extra: [
      { file: "unnamed (5).jpg", alt: "La misma camiseta sobre fondo negro" },
      { file: "unnamed (4).jpg", alt: "Detalle del cuello en V con costura azul" },
    ],
    category: "selecciones",
    year: 1986,
    price: 89900,
    stock: [4, 6, 5, 3],
    isFeatured: true,
    isNew: true,
  },
  {
    id: "prueba-rossonera-1994",
    name: "Rossonera '94",
    file: "unnamed (3).jpg",
    alt: "Camiseta retro a bastones rojos y negros con cuello blanco",
    category: "clubes",
    year: 1994,
    price: 92000,
    stock: [0, 2, 1, 1],
    isNew: true,
  },
];

const cloud = {
  name: env.CLOUDINARY_CLOUD_NAME,
  key: env.CLOUDINARY_API_KEY,
  secret: env.CLOUDINARY_API_SECRET,
};

async function cloudinary(action, params, file) {
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const base = Object.keys(signed)
    .sort()
    .map((k) => `${k}=${signed[k]}`)
    .join("&");
  const body = new FormData();
  for (const [k, v] of Object.entries(signed)) body.set(k, v);
  body.set("api_key", cloud.key);
  body.set(
    "signature",
    createHash("sha1")
      .update(base + cloud.secret)
      .digest("hex"),
  );
  if (file) body.set("file", file);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud.name}/image/${action}`, {
    method: "POST",
    body,
  });
  if (!res.ok) throw new Error(`Cloudinary ${action} respondió ${res.status}`);
}

/** Igual que el panel: gira según EXIF, achica a 1600 px y pasa a WebP sin metadatos. */
async function processPhoto(path) {
  const { data, info } = await sharp(readFileSync(path))
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  const blur = await sharp(data).resize(12).webp({ quality: 40 }).toBuffer();
  return {
    data,
    width: info.width,
    height: info.height,
    blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

async function createIfMissing(path, data) {
  const ref = db.doc(path);
  if ((await ref.get()).exists) return false;
  await ref.create({ ...data, ...stamp() });
  return true;
}

/** Procesa y sube una foto; devuelve la entrada para `images` del producto. */
async function uploadImage(productId, file, alt, sortOrder) {
  const photo = await processPhoto(`img test/${file}`);
  const id = `cld-${randomUUID()}`;
  const storagePath = `products/${productId}/${id}.webp`;
  await cloudinary(
    "upload",
    { public_id: storagePath.replace(/\.webp$/, ""), asset_folder: `products/${productId}` },
    new Blob([new Uint8Array(photo.data)], { type: "image/webp" }),
  );
  return {
    id,
    storagePath,
    alt,
    sortOrder,
    width: photo.width,
    height: photo.height,
    blurDataUrl: photo.blurDataUrl,
  };
}

/** Suma a un producto que ya existe las fotos extra que todavía no tiene. */
async function addMissingExtras(item, doc) {
  const have = (doc.get("images") ?? []).length;
  const missing = (item.extra ?? []).slice(Math.max(0, have - 1));
  if (missing.length === 0) return 0;
  const added = [];
  for (const [i, x] of missing.entries()) {
    added.push(await uploadImage(item.id, x.file, x.alt, have + i));
  }
  await doc.ref.update({
    images: FieldValue.arrayUnion(...added),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return added.length;
}

async function seedProduct(item) {
  const existing = await db.doc(`products/${item.id}`).get();
  if (existing.exists) {
    const added = await addMissingExtras(item, existing);
    return added ? `Fotos sumadas (${added})` : "Ya existía";
  }
  const images = [await uploadImage(item.id, item.file, item.alt, 0)];
  for (const [i, x] of (item.extra ?? []).entries()) {
    images.push(await uploadImage(item.id, x.file, x.alt, i + 1));
  }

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
    description: "Producto de prueba para revisar la tienda. No está a la venta.",
    features: ["Producto de prueba"],
    categoryId: item.category,
    categorySlug: item.category,
    teamId: null,
    teamName: null,
    seasonId: String(item.year),
    seasonLabel: String(item.year),
    decade: Math.floor(item.year / 10) * 10,
    brandId: null,
    brandName: null,
    kitType: "home",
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
    images,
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
      note: "Stock inicial (prueba)",
      createdBy: "seed-prueba",
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
  return "Creado";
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
  for (const year of new Set(PRODUCTS.map((p) => p.year))) {
    await createIfMissing(`seasons/${year}`, {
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
  await createIfMissing("settings/bankTransfer", BANK);

  for (const item of PRODUCTS) {
    console.log(`${await seedProduct(item)}: ${item.name}`);
  }
  const { id: collectionId, ...collection } = COLLECTION;
  const created = await createIfMissing(`collections/${collectionId}`, collection);
  console.log(`${created ? "Creada" : "Ya existía"}: ${COLLECTION.name}`);
  console.log("La tienda los muestra en hasta 5 minutos (caché del catálogo).");
}

async function remove() {
  for (const item of PRODUCTS) {
    const ref = db.doc(`products/${item.id}`);
    const doc = await ref.get();
    for (const image of doc.exists ? (doc.get("images") ?? []) : []) {
      await cloudinary("destroy", {
        public_id: image.storagePath.replace(/\.webp$/, ""),
        invalidate: "true",
      });
    }
    const moves = await db.collection("inventoryMovements").where("productId", "==", item.id).get();
    await Promise.all(moves.docs.map((d) => d.ref.delete()));
    const alerts = await db.collection("stockAlerts").where("productId", "==", item.id).get();
    await Promise.all(alerts.docs.map((d) => d.ref.delete()));
    await ref.delete();
  }
  await Promise.all(
    [
      ...SHIPPING.map((s) => `shippingMethods/${s.id}`),
      `sizeCharts/${CHART.id}`,
      `collections/${COLLECTION.id}`,
    ].map((p) => db.doc(p).delete()),
  );
  const bank = await db.doc("settings/bankTransfer").get();
  if (bank.get("alias") === BANK.alias) await bank.ref.delete();
  console.log("Productos de prueba borrados. Talles, categorías y temporadas quedan.");
}

await (process.argv.includes("--borrar") ? remove() : seed());
