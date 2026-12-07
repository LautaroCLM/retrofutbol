import { slugify } from "../slugify";
import type { FieldDef, TaxonomyDef } from "./config";

/** Lee el FormData según los campos declarados: lo que no está declarado se ignora. */
export function readRaw(def: { fields: FieldDef[] }, formData: FormData): Record<string, unknown> {
  const raw: Record<string, unknown> = {};
  for (const field of def.fields) {
    const value = formData.get(field.name);
    if (field.type === "checkbox") raw[field.name] = value === "on";
    else if (field.type === "number")
      raw[field.name] = value === "" || value === null ? 0 : Number(value);
    else raw[field.name] = typeof value === "string" ? value : "";
  }
  return raw;
}

/** "1993/94" → { startYear: 1993, endYear: 1994 }; "1986" → { startYear: 1986, endYear: null }. */
export function seasonYears(label: string) {
  const match = /^(\d{4})(?:\/(\d{2}))?$/.exec(label.trim());
  if (!match) return { startYear: Number.NaN, endYear: null };
  const startYear = Number(match[1]);
  if (!match[2]) return { startYear, endYear: null };
  const century = Math.floor(startYear / 100) * 100;
  let endYear = century + Number(match[2]);
  if (endYear < startYear) endYear += 100;
  return { startYear, endYear };
}

/** Completa lo que el usuario no carga: slug, años de la temporada, categoría raíz. */
export function withDerived(
  def: TaxonomyDef,
  raw: Record<string, unknown>,
  id: string,
  existing?: Record<string, unknown> | null,
) {
  const data = { ...raw };
  if (def.kind === "temporadas") Object.assign(data, seasonYears(String(raw.label ?? "")));
  if (def.hasSlug) data.slug = id;
  // Sin monto cargado = sin envío gratis.
  if (def.kind === "envios" && !data.freeOverAmount) data.freeOverAmount = null;
  if (def.kind === "categorias") data.parentId = existing?.parentId ?? null;
  return data;
}

/** Id del documento = slug del título. Es estable: editar el nombre no cambia la URL. */
export function idFor(def: TaxonomyDef, raw: Record<string, unknown>) {
  return slugify(String(raw[def.titleField] ?? ""));
}
