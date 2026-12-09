import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

/**
 * Datos internos de cada camiseta: costo de compra y ubicación en el depósito. Viven en
 * `productInternal/{productId}`, aparte del producto: las camisetas publicadas se pueden leer desde
 * el navegador y esto no tiene que llegar nunca a la tienda. Las reglas de Firestore no abren esta
 * colección; solo la lee y escribe el servidor.
 */
const internal = () => adminDb().collection("productInternal");

type Internal = { cost: number | null; location: string | null };

function read(data: FirebaseFirestore.DocumentData | undefined): Internal {
  return {
    cost: typeof data?.cost === "number" ? data.cost : null,
    location: typeof data?.location === "string" && data.location ? data.location : null,
  };
}

export async function getProductCost(productId: string): Promise<number | null> {
  return read((await internal().doc(productId).get()).data()).cost;
}

export async function getAllInternal(): Promise<Map<string, Internal>> {
  const snap = await internal().get();
  return new Map(snap.docs.map((d) => [d.id, read(d.data())]));
}

/** Ubicaciones de algunos productos (los de un pedido), por id. */
export async function getLocations(productIds: string[]): Promise<Record<string, string>> {
  const ids = [...new Set(productIds)];
  if (ids.length === 0) return {};
  const db = adminDb();
  const snaps = await db.getAll(...ids.map((id) => internal().doc(id)), {
    fieldMask: ["location"],
  });
  return Object.fromEntries(
    snaps.flatMap((s) => {
      const { location } = read(s.data());
      return location ? [[s.id, location]] : [];
    }),
  );
}

/** Cambia un dato interno sin tocar el otro; null lo borra. */
export async function setInternal(
  productId: string,
  field: keyof Internal,
  value: number | string | null,
  updatedBy: string,
) {
  await internal()
    .doc(productId)
    .set(
      {
        [field]: value === null ? FieldValue.delete() : value,
        updatedBy,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
}
