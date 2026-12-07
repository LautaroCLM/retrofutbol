"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { requireStaff } from "@/features/auth/staff";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";

import { parsePercent, ROUNDING } from "./plan";
import { applyPriceChange } from "./repository";

const MAX_PRODUCTS = 500;

export async function applyBulkPrice(form: FormData) {
  await requireStaff();
  const percent = parsePercent(String(form.get("porcentaje") ?? ""));
  const step = ROUNDING.find((r) => r === Number(form.get("redondeo")));
  const expected = form
    .getAll("item")
    .slice(0, MAX_PRODUCTS)
    .flatMap((raw) => {
      const [id, price] = String(raw).split(":");
      return id && /^[a-z0-9-]+$/.test(id) && Number(price) > 0
        ? [{ id, price: Number(price) }]
        : [];
    });
  if (percent === null || !step || expected.length === 0) redirect("/admin/productos/precios");

  const { updated, skipped } = await applyPriceChange(expected, percent, step);
  revalidatePath("/admin/productos");
  updateTag(CATALOG_TAG);
  redirect(`/admin/productos/precios?aplicados=${updated}&omitidos=${skipped}`);
}
