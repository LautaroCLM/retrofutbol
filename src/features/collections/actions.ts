"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { slugify } from "@/features/catalog/slugify";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";

import { createCollection, deleteCollection, getCollection, updateCollection } from "./repository";
import { collectionSchema, readCollectionForm } from "./schema";

export type CollectionState = { error: string | null };

/** Alta o edición. El id sale del nombre al crearla y no cambia después (es la dirección pública). */
export async function saveCollection(
  id: string | null,
  _prev: CollectionState,
  form: FormData,
): Promise<CollectionState> {
  await requireStaff();
  const parsed = collectionSchema.safeParse(readCollectionForm(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };

  const targetId = id ?? slugify(parsed.data.name).slice(0, 80);
  if (!targetId) return { error: "Poné un nombre a la colección." };
  try {
    if (id) {
      if (!(await getCollection(id))) return { error: "Esa colección ya no existe." };
      await updateCollection(id, parsed.data);
    } else {
      await createCollection(targetId, parsed.data);
    }
  } catch (error) {
    if ((error as { code?: number }).code === 6) {
      return { error: "Ya hay una colección con ese nombre." };
    }
    return { error: "No pudimos guardar. Probá de nuevo." };
  }
  revalidatePath("/admin/catalogo/colecciones");
  updateTag(CATALOG_TAG);
  redirect("/admin/catalogo/colecciones");
}

export async function removeCollection(form: FormData) {
  await requireStaff();
  const id = form.get("id");
  if (typeof id !== "string" || !(await getCollection(id))) return;
  await deleteCollection(id);
  revalidatePath("/admin/catalogo/colecciones");
  updateTag(CATALOG_TAG);
  redirect("/admin/catalogo/colecciones");
}
