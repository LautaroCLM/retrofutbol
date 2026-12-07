"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";

import { sizeChartSchema } from "../schemas/taxonomy";
import { slugify } from "../slugify";
import { TAXONOMIES } from "../taxonomies/config";
import { listItems } from "../taxonomies/repository";
import { readSizeChartForm } from "./form-data";
import { createSizeChart, getSizeChart, updateSizeChart } from "./repository";

export type SizeChartState = { error: string | null; values: Record<string, string> };

export async function saveSizeChart(
  id: string | null,
  _prev: SizeChartState,
  form: FormData,
): Promise<SizeChartState> {
  await requireStaff();
  const values: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === "string") values[k] = v;
  const fail = (error: string) => ({ error, values });

  const sizes = await listItems(TAXONOMIES.talles);
  const parsed = sizeChartSchema.safeParse(
    readSizeChartForm(
      form,
      sizes.map((s) => s.id),
    ),
  );
  if (!parsed.success) {
    return parsed.error.issues[0]?.path[0] === "rows"
      ? fail("Completá ancho y largo de cada talle, en centímetros (ej. 52,5).")
      : fail("Poné un nombre a la guía.");
  }
  if (parsed.data.rows.length === 0) return fail("Cargá las medidas de al menos un talle.");

  const targetId = id ?? slugify(parsed.data.name);
  if (!targetId) return fail("Poné un nombre a la guía.");
  try {
    if (id) {
      if (!(await getSizeChart(id))) return fail("Esa guía ya no existe.");
      await updateSizeChart(id, parsed.data);
    } else {
      await createSizeChart(targetId, parsed.data);
    }
  } catch (error) {
    if ((error as { code?: number }).code === 6) return fail("Ya hay una guía con ese nombre.");
    return fail("No pudimos guardar. Probá de nuevo.");
  }
  revalidatePath("/admin/catalogo/guias");
  updateTag(CATALOG_TAG);
  redirect("/admin/catalogo/guias");
}
