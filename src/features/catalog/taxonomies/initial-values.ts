import type { TaxonomyDef } from "./config";
import type { TaxonomyItem } from "./repository";

/** Valores iniciales del formulario (todo como texto). Un alta nueva arranca visible y ordenada al final. */
export function initialValues(def: TaxonomyDef, item: TaxonomyItem | null): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of def.fields) {
    const current = item?.[field.name];
    if (field.type === "checkbox") values[field.name] = String(item ? current === true : true);
    else if (field.type === "select")
      values[field.name] = String(current ?? field.options?.[0]?.value ?? "");
    else
      values[field.name] =
        current === undefined || current === null
          ? field.type === "number"
            ? "0"
            : ""
          : String(current);
  }
  return values;
}
