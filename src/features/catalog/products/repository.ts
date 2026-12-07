import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { ProductInput } from "../schemas/product";
import { denormalize, type References } from "./denormalize";
import type { StoredVariant } from "./variants";

export type ProductDoc = Omit<ProductInput, "variants"> & {
  id: string;
  variants: StoredVariant[];
  totalStock: number;
  minPrice: number;
};

export type ProductRow = Pick<ProductDoc, "id" | "name" | "status" | "price" | "totalStock"> & {
  teamName: string | null;
  seasonLabel: string | null;
};

const products = () => adminDb().collection("products");

export async function listProducts(): Promise<ProductRow[]> {
  const snap = await products()
    .select("name", "status", "price", "totalStock", "teamName", "seasonLabel", "updatedAt")
    .get();
  return snap.docs
    .map(
      (doc) =>
        ({ ...doc.data(), id: doc.id }) as ProductRow & { updatedAt?: { toMillis(): number } },
    )
    .sort((a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0));
}

export async function getProduct(id: string): Promise<ProductDoc | null> {
  const doc = await products().doc(id).get();
  return doc.exists ? ({ ...doc.data(), id: doc.id } as ProductDoc) : null;
}

/** Lee un documento de taxonomía y devuelve solo lo que el producto copia. */
export async function loadReferences(ids: {
  categoryId: string;
  teamId: string | null;
  seasonId: string | null;
  brandId: string | null;
}): Promise<References & { missing: string[] }> {
  const db = adminDb();
  const get = async (collection: string, id: string | null) => {
    if (!id) return null;
    const doc = await db.collection(collection).doc(id).get();
    return doc.exists ? doc.data()! : null;
  };
  const [category, team, season, brand] = await Promise.all([
    get("categories", ids.categoryId),
    get("teams", ids.teamId),
    get("seasons", ids.seasonId),
    get("brands", ids.brandId),
  ]);
  const missing: string[] = [];
  if (!category) missing.push("categoryId");
  if (ids.teamId && !team) missing.push("teamId");
  if (ids.seasonId && !season) missing.push("seasonId");
  if (ids.brandId && !brand) missing.push("brandId");
  return {
    category: category ? { slug: String(category.slug) } : null,
    team: team ? { name: String(team.name) } : null,
    season: season ? { label: String(season.label), startYear: Number(season.startYear) } : null,
    brand: brand ? { name: String(brand.name) } : null,
    missing,
  };
}

type Saved = ProductInput & { variants: StoredVariant[] };

function documentFor(input: Saved, refs: References) {
  return { ...input, ...denormalize(input, refs, input.variants) };
}

/** id = slug: la unicidad la garantiza `create` de forma atómica. Lanza si ya existe. */
export async function createProduct(id: string, input: Saved, refs: References) {
  await products()
    .doc(id)
    .create({
      ...documentFor(input, refs),
      publishedAt: input.status === "published" ? FieldValue.serverTimestamp() : null,
      archivedAt: input.status === "archived" ? FieldValue.serverTimestamp() : null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
}

/**
 * Actualiza datos editables. El stock NO se toca acá: se reescriben los talles dentro de una
 * transacción conservando el `stock` que tengan en ese momento (así no se pisa una venta concurrente).
 */
export async function updateProduct(
  id: string,
  input: Omit<Saved, "variants"> & { variants: Omit<StoredVariant, "stock">[] },
  refs: References,
) {
  const ref = products().doc(id);
  await adminDb().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error("not-found");
    const current = new Map(
      ((snap.get("variants") ?? []) as StoredVariant[]).map((v) => [v.id, v.stock]),
    );
    const variants = input.variants.map((v) => ({ ...v, stock: current.get(v.id) ?? 0 }));
    const previous = snap.get("status") as string;
    // Las fotos las administra su propio módulo: acá no se reescriben para no pisar una subida.
    const fields: Record<string, unknown> = documentFor({ ...input, variants }, refs);
    delete fields.images;
    tx.update(ref, {
      ...fields,
      ...(input.status === "published" && previous !== "published"
        ? { publishedAt: FieldValue.serverTimestamp() }
        : {}),
      ...(input.status === "archived" && previous !== "archived"
        ? { archivedAt: FieldValue.serverTimestamp() }
        : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
}
