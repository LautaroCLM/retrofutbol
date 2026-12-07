"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CATALOG_TAG } from "@/features/storefront/catalog-tag";
import { requireStaff } from "@/features/auth/staff";

import { getTaxonomy } from "./config";
import { idFor, readRaw, withDerived } from "./form-data";
import { createItem, getItem, updateItem } from "./repository";
import type { SaveState } from "./types";

const GENERIC = "No pudimos guardar. Probá de nuevo en un momento.";

function stringValues(raw: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, String(value)]));
}

/** Alta o edición. Zod valida todo en el servidor; el formulario del navegador es solo comodidad. */
export async function saveTaxonomy(
  kind: string,
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  await requireStaff();
  const def = getTaxonomy(kind);
  if (!def) return { error: GENERIC, fieldErrors: {}, values: {} };

  const raw = readRaw(def, formData);
  const values = stringValues(raw);
  const editingId = formData.get("id");
  const isEdit = typeof editingId === "string" && editingId !== "";
  const id = isEdit ? editingId : idFor(def, raw);

  if (!id) {
    return { error: null, fieldErrors: { [def.titleField]: "Es obligatorio." }, values };
  }
  const existing = isEdit ? await getItem(def, id) : null;
  if (isEdit && !existing) return { error: "Ese registro ya no existe.", fieldErrors: {}, values };

  const parsed = def.schema.safeParse(withDerived(def, raw, id, existing));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? def.titleField);
      const field =
        key === "startYear" || key === "endYear" || key === "slug" ? def.titleField : key;
      fieldErrors[field] ??= issue.message;
    }
    return { error: null, fieldErrors, values };
  }

  try {
    if (isEdit) await updateItem(def, id, parsed.data);
    else await createItem(def, id, parsed.data);
  } catch (error) {
    const code = (error as { code?: number }).code;
    // 6 = ALREADY_EXISTS en gRPC.
    if (!isEdit && code === 6) {
      return {
        error: null,
        fieldErrors: { [def.titleField]: "Ya cargaste uno con ese nombre." },
        values,
      };
    }
    return { error: GENERIC, fieldErrors: {}, values };
  }
  updateTag(CATALOG_TAG);
  redirect(`/admin/catalogo/${def.kind}`);
}
