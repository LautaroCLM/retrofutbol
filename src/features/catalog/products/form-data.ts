import { PRODUCT_STATUSES, KIT_TYPES } from "../schemas/product";
import { parseMoney } from "./money";
import type { SizeSelection } from "./variants";

export type ProductForm = {
  name: string;
  description: string;
  features: string[];
  categoryId: string;
  teamId: string | null;
  seasonId: string | null;
  brandId: string | null;
  kitType: string;
  sizeChartId: string | null;
  price: number | null;
  compareAtPrice: number | null;
  status: string;
  isNew: boolean;
  isFeatured: boolean;
  sizes: SizeSelection[];
};

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};
const nullable = (form: FormData, key: string) => text(form, key) || null;

/** Lee el formulario del producto. Solo interpreta formato; el significado lo valida Zod. */
export function readProductForm(form: FormData, sizeIds: string[]): ProductForm {
  const compare = text(form, "compareAtPrice");
  return {
    name: text(form, "name"),
    description: text(form, "description"),
    features: text(form, "features")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
    categoryId: text(form, "categoryId"),
    teamId: nullable(form, "teamId"),
    seasonId: nullable(form, "seasonId"),
    brandId: nullable(form, "brandId"),
    kitType: text(form, "kitType") || KIT_TYPES[0],
    sizeChartId: nullable(form, "sizeChartId"),
    price: parseMoney(text(form, "price")),
    compareAtPrice: compare ? parseMoney(compare) : null,
    status: text(form, "status") || PRODUCT_STATUSES[0],
    isNew: form.get("isNew") === "on",
    isFeatured: form.get("isFeatured") === "on",
    sizes: sizeIds.map((sizeId) => {
      const stock = Number(text(form, `stock-${sizeId}`) || 0);
      return {
        sizeId,
        active: form.get(`size-${sizeId}`) === "on",
        initialStock: Number.isInteger(stock) && stock > 0 ? stock : 0,
      };
    }),
  };
}
