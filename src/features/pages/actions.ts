"use server";

import { revalidatePath } from "next/cache";

import { requireStaff } from "@/features/auth/staff";

import { getPageDef } from "./config";
import { savePage } from "./repository";
import { pageSchema } from "./schema";

export type PageFormState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  saved: boolean;
  /** Lo enviado, para que un error no borre lo escrito. */
  values: { title: string; body: string; isPublished: boolean } | null;
};

const str = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

export async function savePageAction(
  slug: string,
  _prev: PageFormState,
  form: FormData,
): Promise<PageFormState> {
  const staff = await requireStaff();
  const def = getPageDef(slug);
  const values = {
    title: str(form, "title"),
    body: str(form, "body"),
    isPublished: form.get("isPublished") === "on",
  };
  if (!def) return { error: "Esa página no existe.", fieldErrors: {}, saved: false, values };

  const parsed = pageSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: null, fieldErrors, saved: false, values };
  }
  if (parsed.data.isPublished && parsed.data.body === "") {
    return {
      error: null,
      fieldErrors: { body: "Para publicar, escribí el texto." },
      saved: false,
      values,
    };
  }
  try {
    await savePage(slug, parsed.data, staff.userId);
  } catch {
    return { error: "No pudimos guardar. Probá de nuevo.", fieldErrors: {}, saved: false, values };
  }
  revalidatePath(def.path);
  revalidatePath("/admin/paginas");
  return { error: null, fieldErrors: {}, saved: true, values };
}
