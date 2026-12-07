import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { SettingsId } from "./config";

/** Documento de configuración sin los campos internos, o null si todavía no se cargó. */
export async function getSettingsDoc(id: SettingsId): Promise<Record<string, unknown> | null> {
  const doc = await adminDb().collection("settings").doc(id).get();
  if (!doc.exists) return null;
  const data = { ...doc.data() } as Record<string, unknown>;
  delete data.updatedAt;
  return data;
}

export async function saveSettingsDoc(id: SettingsId, data: Record<string, unknown>) {
  await adminDb()
    .collection("settings")
    .doc(id)
    .set({ ...data, updatedAt: FieldValue.serverTimestamp() });
}
