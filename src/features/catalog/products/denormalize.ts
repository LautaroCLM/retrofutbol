import { decadeOf } from "../schemas/taxonomy";
import type { ProductInput } from "../schemas/product";
import { totalStock } from "@/features/inventory/movements";

export type References = {
  category: { slug: string } | null;
  team: { name: string } | null;
  season: { label: string; startYear: number } | null;
  brand: { name: string } | null;
};

type VariantStock = { stock: number; isActive: boolean; priceOverride: number | null };

/** Copias para listar y filtrar sin combinar colecciones. Se recalculan en cada guardado. */
export function denormalize(
  product: Pick<ProductInput, "price">,
  refs: References,
  variants: VariantStock[],
) {
  const prices = variants.filter((v) => v.isActive).map((v) => v.priceOverride ?? product.price);
  return {
    teamName: refs.team?.name ?? null,
    seasonLabel: refs.season?.label ?? null,
    decade: refs.season ? decadeOf(refs.season.startYear) : null,
    brandName: refs.brand?.name ?? null,
    categorySlug: refs.category?.slug ?? null,
    totalStock: totalStock(variants),
    minPrice: prices.length ? Math.min(...prices) : product.price,
  };
}
