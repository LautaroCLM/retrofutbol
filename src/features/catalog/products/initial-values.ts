import type { ProductDoc } from "./repository";

/** Valores del formulario como texto. Un producto nuevo arranca en borrador. */
export function productInitialValues(product: ProductDoc | null): Record<string, string> {
  if (!product) return { kitType: "home", status: "draft" };
  const values: Record<string, string> = {
    name: product.name,
    description: product.description ?? "",
    features: product.features.join("\n"),
    categoryId: product.categoryId,
    teamId: product.teamId ?? "",
    seasonId: product.seasonId ?? "",
    brandId: product.brandId ?? "",
    kitType: product.kitType,
    sizeChartId: product.sizeChartId ?? "",
    price: String(product.price),
    compareAtPrice: product.compareAtPrice === null ? "" : String(product.compareAtPrice),
    status: product.status,
  };
  if (product.isNew) values.isNew = "on";
  if (product.isFeatured) values.isFeatured = "on";
  for (const v of product.variants) if (v.isActive) values[`size-${v.sizeId}`] = "on";
  return values;
}
