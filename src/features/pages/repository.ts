import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { PageInput } from "./schema";

export type StoredPage = PageInput & { slug: string };

export async function getPage(slug: string): Promise<StoredPage | null> {
  const doc = await adminDb().collection("pages").doc(slug).get();
  if (!doc.exists) return null;
  return {
    slug,
    title: String(doc.get("title") ?? ""),
    body: String(doc.get("body") ?? ""),
    isPublished: doc.get("isPublished") === true,
  };
}

/** Qué páginas existen y cuáles están publicadas, para el listado del panel. */
export async function getPageStates(): Promise<Map<string, boolean>> {
  const snap = await adminDb().collection("pages").select("isPublished").get();
  return new Map(snap.docs.map((d) => [d.id, d.get("isPublished") === true]));
}

export async function savePage(slug: string, input: PageInput, by: string) {
  await adminDb()
    .collection("pages")
    .doc(slug)
    .set({ ...input, updatedBy: by, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
}
