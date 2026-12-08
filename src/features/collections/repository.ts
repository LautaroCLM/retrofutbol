import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";

import { CATALOG_TAG } from "@/features/storefront/catalog-tag";
import { adminDb } from "@/lib/firebase/admin";

import type { CollectionInput } from "./schema";

export type Collection = CollectionInput & { id: string };

const col = () => adminDb().collection("collections");

const toCollection = (id: string, d: FirebaseFirestore.DocumentData): Collection => ({
  id,
  name: String(d.name),
  description: typeof d.description === "string" ? d.description : null,
  productIds: Array.isArray(d.productIds) ? d.productIds.map(String) : [],
  sortOrder: typeof d.sortOrder === "number" ? d.sortOrder : 0,
  isActive: d.isActive === true,
});

const byOrder = (a: Collection, b: Collection) =>
  a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "es");

/** Todas, para el panel. */
export async function listCollections(): Promise<Collection[]> {
  const snap = await col().get();
  return snap.docs.map((d) => toCollection(d.id, d.data())).sort(byOrder);
}

export async function getCollection(id: string): Promise<Collection | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(id)) return null;
  const doc = await col().doc(id).get();
  return doc.exists ? toCollection(doc.id, doc.data()!) : null;
}

/** Las visibles en la tienda, dentro del mismo caché que el catálogo. */
export async function getActiveCollections(): Promise<Collection[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const snap = await col().where("isActive", "==", true).get();
  return snap.docs.map((d) => toCollection(d.id, d.data())).sort(byOrder);
}

export async function createCollection(id: string, data: CollectionInput) {
  await col()
    .doc(id)
    .create({
      ...data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
}

export async function updateCollection(id: string, data: CollectionInput) {
  await col()
    .doc(id)
    .update({ ...data, updatedAt: FieldValue.serverTimestamp() });
}

export async function deleteCollection(id: string) {
  await col().doc(id).delete();
}
