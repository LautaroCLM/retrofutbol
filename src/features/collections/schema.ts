import { z } from "zod";

import { PRODUCT_ID } from "@/lib/ids";

z.config(z.locales.es());

export const MAX_COLLECTION_PRODUCTS = 60;

/** Colección armada a mano (p. ej. «México 86»): un nombre, un texto corto y sus camisetas. */
export const collectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Poné un nombre a la colección." })
    .max(60, { error: "Máximo 60 caracteres." }),
  description: z
    .string()
    .trim()
    .max(280, { error: "Máximo 280 caracteres." })
    .transform((v) => v || null),
  productIds: z
    .array(z.string().regex(PRODUCT_ID))
    .min(1, { error: "Elegí al menos una camiseta." })
    .max(MAX_COLLECTION_PRODUCTS, { error: `Hasta ${MAX_COLLECTION_PRODUCTS} camisetas.` })
    .transform((ids) => [...new Set(ids)]),
  sortOrder: z.coerce.number().int().min(0).max(999).catch(0),
  isActive: z.boolean(),
});
export type CollectionInput = z.infer<typeof collectionSchema>;

const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

/** Lee el formulario del panel tal como llega; la validación la hace el esquema. */
export function readCollectionForm(form: FormData) {
  return {
    name: text(form, "name"),
    description: text(form, "description"),
    productIds: form.getAll("productIds").filter((v): v is string => typeof v === "string"),
    sortOrder: text(form, "sortOrder") || "0",
    isActive: form.get("isActive") === "on",
  };
}
