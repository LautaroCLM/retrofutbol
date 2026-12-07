import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

export type SizeChart = {
  id: string;
  name: string;
  rows: { sizeId: string; chestCm: number; lengthCm: number }[];
  notes: string | null;
};

const charts = () => adminDb().collection("sizeCharts");

const toChart = (id: string, data: FirebaseFirestore.DocumentData): SizeChart => ({
  id,
  name: String(data.name),
  rows: data.rows ?? [],
  notes: data.notes ?? null,
});

export async function listSizeCharts(): Promise<SizeChart[]> {
  const snap = await charts().get();
  return snap.docs
    .map((d) => toChart(d.id, d.data()))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export async function getSizeChart(id: string): Promise<SizeChart | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(id)) return null;
  const doc = await charts().doc(id).get();
  return doc.exists ? toChart(doc.id, doc.data()!) : null;
}

export async function createSizeChart(id: string, data: Omit<SizeChart, "id">) {
  await charts()
    .doc(id)
    .create({ ...data, createdAt: FieldValue.serverTimestamp() });
}

export async function updateSizeChart(id: string, data: Omit<SizeChart, "id">) {
  await charts()
    .doc(id)
    .update({ ...data, updatedAt: FieldValue.serverTimestamp() });
}
