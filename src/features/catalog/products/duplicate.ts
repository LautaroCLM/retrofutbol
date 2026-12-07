import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { ProductDoc } from "./repository";
import { skuFor, type StoredVariant } from "./variants";

const MAX_COPIES = 20;

/**
 * Copia un producto como BORRADOR, sin stock ni fotos. El stock no se copia (no existe esa
 * mercadería hasta que se cargue) y las fotos tampoco: compartir el archivo haría que borrarla en
 * una copia la borre en el original. Devuelve el id nuevo, o null si no existe.
 */
export async function duplicateProduct(sourceId: string): Promise<string | null> {
  const products = adminDb().collection("products");
  const source = await products.doc(sourceId).get();
  if (!source.exists) return null;
  const data = source.data() as ProductDoc & Record<string, unknown>;
  const labels = new Map(
    (await adminDb().collection("sizes").get()).docs.map((s) => [s.id, String(s.get("label"))]),
  );

  for (let n = 1; n <= MAX_COPIES; n++) {
    const suffix = n === 1 ? "copia" : `copia-${n}`;
    const id = `${sourceId.slice(0, 100)}-${suffix}`;
    const variants = (data.variants as StoredVariant[]).map((v) => ({
      ...v,
      stock: 0,
      sku: skuFor(id, labels.get(v.sizeId) ?? v.sizeId),
    }));
    try {
      await products.doc(id).create({
        ...data,
        slug: id,
        name: `${data.name.slice(0, 105)} (${suffix.replace("-", " ")})`,
        status: "draft",
        isFeatured: false,
        featuredOrder: null,
        variants,
        totalStock: 0,
        images: [],
        publishedAt: null,
        archivedAt: null,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return id;
    } catch (error) {
      if ((error as { code?: number }).code !== 6) throw error; // 6 = ya existe: probar el siguiente
    }
  }
  return null;
}
