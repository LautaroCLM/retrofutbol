"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { requireStaff } from "@/features/auth/staff";
import { applyStockMovement } from "@/features/inventory/apply-stock-movement";
import { notifyBackInStock } from "@/features/notifications/notify-back-in-stock";

import { CATALOG_TAG } from "@/features/storefront/catalog-tag";

import { productSchema } from "../schemas/product";
import { getSizeChart } from "../size-charts/repository";
import { slugify } from "../slugify";
import { TAXONOMIES } from "../taxonomies/config";
import { listItems } from "../taxonomies/repository";
import { duplicateProduct } from "./duplicate";
import { readProductForm } from "./form-data";
import { createProduct, getProduct, loadReferences, updateProduct } from "./repository";
import type { ProductFormState, StockFormState } from "./types";
import { buildVariants, type SizeRef, type StoredVariant } from "./variants";

z.config(z.locales.es());

function withoutStock(variant: StoredVariant) {
  const rest: Partial<StoredVariant> = { ...variant };
  delete rest.stock;
  return rest;
}

const GENERIC = "No pudimos guardar. Probá de nuevo en un momento.";

function submitted(form: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries()) if (typeof value === "string") values[key] = value;
  return values;
}

async function loadSizes(): Promise<SizeRef[]> {
  const items = await listItems(TAXONOMIES.talles);
  return items.map((i) => ({ id: i.id, label: String(i.label), sortOrder: Number(i.sortOrder) }));
}

/** Alta o edición de un producto. El stock inicial entra por applyStockMovement(), nunca como dato suelto. */
export async function saveProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const staff = await requireStaff();
  const values = submitted(formData);
  const fail = (fieldErrors: Record<string, string>, error: string | null = null) => ({
    error,
    fieldErrors,
    values,
  });

  const sizes = await loadSizes();
  const form = readProductForm(
    formData,
    sizes.map((s) => s.id),
  );
  const editingId = formData.get("id");
  const isEdit = typeof editingId === "string" && editingId !== "";
  const existing = isEdit ? await getProduct(editingId) : null;
  if (isEdit && !existing) return fail({}, "Ese producto ya no existe.");

  const id = existing?.id ?? slugify(form.name);
  if (!id) return fail({ name: "Es obligatorio." });
  if (form.price === null) return fail({ price: "Ingresá un precio, por ejemplo 45000." });

  const { variants, initialStock } = buildVariants(id, sizes, form.sizes, existing?.variants ?? []);
  const parsed = productSchema.safeParse({
    slug: id,
    name: form.name,
    description: form.description,
    features: form.features,
    categoryId: form.categoryId,
    teamId: form.teamId,
    seasonId: form.seasonId,
    brandId: form.brandId,
    kitType: form.kitType,
    sizeChartId: form.sizeChartId,
    price: form.price,
    compareAtPrice: form.compareAtPrice,
    status: form.status,
    isFeatured: form.isFeatured,
    featuredOrder: existing?.featuredOrder ?? null,
    isNew: form.isNew,
    lowStockThreshold: existing?.lowStockThreshold ?? null,
    seoTitle: existing?.seoTitle ?? null,
    seoDescription: existing?.seoDescription ?? null,
    variants: variants.map(withoutStock),
    images: existing?.images ?? [],
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "name");
      fieldErrors[key === "variants" ? "sizes" : key] ??= issue.message;
    }
    return fail(fieldErrors);
  }

  const refs = await loadReferences(parsed.data);
  if (refs.missing.length) {
    return fail(Object.fromEntries(refs.missing.map((k) => [k, "Elegí una opción válida."])));
  }

  if (parsed.data.sizeChartId && !(await getSizeChart(parsed.data.sizeChartId))) {
    return fail({ sizeChartId: "Elegí una opción válida." });
  }

  try {
    const doc = { ...parsed.data, variants };
    if (existing) await updateProduct(id, doc, refs);
    else await createProduct(id, doc, refs);
  } catch (error) {
    if (!existing && (error as { code?: number }).code === 6) {
      return fail({ name: "Ya cargaste un producto con ese nombre." });
    }
    return fail({}, GENERIC);
  }

  let stockFailed = false;
  for (const item of initialStock) {
    const result = await applyStockMovement({
      productId: id,
      variantId: item.variantId,
      kind: "restock",
      quantity: item.quantity,
      note: "Stock inicial",
      createdBy: staff.userId,
    });
    if (!result.ok) stockFailed = true;
  }
  revalidatePath("/admin/productos");
  updateTag(CATALOG_TAG);
  redirect(`/admin/productos/${id}${stockFailed ? "?aviso=stock" : "?guardado=1"}`);
}

/** Suma o resta stock de un talle: positivo repone, negativo ajusta y exige nota. */
export async function adjustStock(
  productId: string,
  _prev: StockFormState,
  formData: FormData,
): Promise<StockFormState> {
  const staff = await requireStaff();
  const variantId = String(formData.get("variantId") ?? "");
  const quantity = Number(formData.get("quantity"));
  const note = String(formData.get("note") ?? "").trim() || null;

  const result = await applyStockMovement({
    productId,
    variantId,
    kind: quantity < 0 ? "adjustment" : "restock",
    quantity,
    note,
    createdBy: staff.userId,
  });
  if (!result.ok) return { error: result.message, done: false };
  // Si el talle estaba agotado y volvió, avisa a quienes lo esperaban (después de responder).
  if (quantity > 0 && result.stockAfter - quantity <= 0) {
    after(() => notifyBackInStock(productId, variantId));
  }
  revalidatePath(`/admin/productos/${productId}`);
  revalidatePath("/admin/stock");
  updateTag(CATALOG_TAG);
  return { error: null, done: true };
}

/** Duplica un producto como borrador y abre la copia. */
export async function duplicateProductAction(form: FormData) {
  await requireStaff();
  const source = String(form.get("id") ?? "");
  if (!/^[a-z0-9-]{1,130}$/.test(source)) return;
  const id = await duplicateProduct(source);
  if (!id) return;
  revalidatePath("/admin/productos");
  redirect(`/admin/productos/${id}?copia=1`);
}
