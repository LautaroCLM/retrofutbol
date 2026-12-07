import { slugify } from "../slugify";
import type { ProductInput } from "../schemas/product";

export type Variant = ProductInput["variants"][number];
export type StoredVariant = Variant & { stock: number };
export type SizeRef = { id: string; label: string; sortOrder: number };
export type SizeSelection = { sizeId: string; active: boolean; initialStock: number };

export function skuFor(slug: string, sizeLabel: string) {
  const base = slug.toUpperCase().slice(0, 30).replace(/-+$/, "");
  return `${base}-${slugify(sizeLabel).toUpperCase()}`.slice(0, 40);
}

/**
 * Arma los talles a guardar. Un talle ya creado nunca se borra (el libro de inventario lo referencia):
 * destildarlo lo desactiva y conserva su stock. Los talles nuevos arrancan en 0 y el stock inicial
 * se registra aparte como movimiento, para que el libro cuente toda la historia.
 */
export function buildVariants(
  slug: string,
  sizes: SizeRef[],
  selections: SizeSelection[],
  existing: StoredVariant[],
) {
  const bySize = new Map(sizes.map((size) => [size.id, size]));
  const chosen = new Map(selections.map((s) => [s.sizeId, s]));
  const variants: StoredVariant[] = existing.map((v) => ({
    ...v,
    isActive: chosen.get(v.sizeId)?.active ?? false,
  }));
  const initialStock: { variantId: string; quantity: number }[] = [];

  const known = new Set(existing.map((v) => v.sizeId));
  for (const selection of selections) {
    const size = bySize.get(selection.sizeId);
    if (!selection.active || !size || known.has(selection.sizeId)) continue;
    const id = `v-${size.id}`;
    variants.push({
      id,
      sizeId: size.id,
      optionLabel: null,
      sku: skuFor(slug, size.label),
      priceOverride: null,
      isActive: true,
      stock: 0,
    });
    if (selection.initialStock > 0)
      initialStock.push({ variantId: id, quantity: selection.initialStock });
  }

  const order = (v: StoredVariant) => bySize.get(v.sizeId)?.sortOrder ?? 9_999;
  variants.sort((a, b) => order(a) - order(b));
  return { variants, initialStock };
}
