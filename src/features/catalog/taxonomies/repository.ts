import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { TaxonomyDef } from "./config";

export type TaxonomyItem = { id: string } & Record<string, unknown>;

function sortKey(def: TaxonomyDef, item: TaxonomyItem) {
  return String(item[def.titleField] ?? "");
}

export async function listItems(def: TaxonomyDef): Promise<TaxonomyItem[]> {
  const snapshot = await adminDb().collection(def.collection).get();
  const items = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }) as TaxonomyItem);
  const byOrder = (a: TaxonomyItem, b: TaxonomyItem) =>
    Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0);
  const hasOrder = def.fields.some((field) => field.name === "sortOrder");
  return items.sort((a, b) =>
    hasOrder
      ? byOrder(a, b) || sortKey(def, a).localeCompare(sortKey(def, b), "es")
      : sortKey(def, a).localeCompare(sortKey(def, b), "es", { numeric: true }),
  );
}

export async function getItem(def: TaxonomyDef, id: string): Promise<TaxonomyItem | null> {
  const doc = await adminDb().collection(def.collection).doc(id).get();
  return doc.exists ? ({ ...doc.data(), id: doc.id } as TaxonomyItem) : null;
}

/** Crea con id = slug: si ya existe, Firestore falla de forma atómica (sin carrera entre dos altas). */
export async function createItem(def: TaxonomyDef, id: string, data: Record<string, unknown>) {
  await adminDb()
    .collection(def.collection)
    .doc(id)
    .create({
      ...data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
}

export async function updateItem(def: TaxonomyDef, id: string, data: Record<string, unknown>) {
  await adminDb()
    .collection(def.collection)
    .doc(id)
    .update({ ...data, updatedAt: FieldValue.serverTimestamp() });
}
