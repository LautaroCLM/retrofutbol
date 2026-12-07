"use server";

import { revalidatePath } from "next/cache";

import { requireOwner } from "@/features/auth/staff";
import { readRaw } from "@/features/catalog/taxonomies/form-data";

import { getSettingsDef } from "./config";
import { saveSettingsDoc } from "./repository";

export type SettingsState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  values: Record<string, string>;
  saved: boolean;
};

/** La configuración (datos bancarios, reglas de pedidos) la cambia solo el dueño. */
export async function saveSettings(
  id: string,
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  await requireOwner();
  const def = getSettingsDef(id);
  if (!def) return { error: "No pudimos guardar.", fieldErrors: {}, values: {}, saved: false };

  const raw = readRaw(def, formData);
  const values = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, String(v)]));
  const parsed = def.schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: null, fieldErrors, values, saved: false };
  }
  try {
    await saveSettingsDoc(def.id, parsed.data);
  } catch {
    return { error: "No pudimos guardar. Probá de nuevo.", fieldErrors: {}, values, saved: false };
  }
  revalidatePath("/admin/configuracion");
  return { error: null, fieldErrors: {}, values, saved: true };
}
