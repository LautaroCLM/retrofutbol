import type { ZodType } from "zod";

import {
  brandSchema,
  categorySchema,
  seasonSchema,
  sizeSchema,
  teamSchema,
} from "../schemas/taxonomy";
import { shippingMethodSchema } from "@/features/settings/schemas";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "checkbox";
  options?: { value: string; label: string }[];
  optional?: boolean;
  hint?: string;
};

export type TaxonomyKind = "categorias" | "equipos" | "temporadas" | "marcas" | "talles" | "envios";

export type TaxonomyDef = {
  kind: TaxonomyKind;
  collection: string;
  singular: string;
  plural: string;
  /** Campo del que sale el nombre visible y el id del documento (slug). */
  titleField: "name" | "label";
  /** Los documentos con slug lo guardan además como campo. */
  hasSlug: boolean;
  schema: ZodType<Record<string, unknown>>;
  /** A dónde vuelve el enlace de arriba. Por defecto, el Catálogo. */
  back?: { href: string; label: string };
  fields: FieldDef[];
};

const ACTIVE: FieldDef = { name: "isActive", label: "Visible en la tienda", type: "checkbox" };

export const TAXONOMIES: Record<TaxonomyKind, TaxonomyDef> = {
  categorias: {
    kind: "categorias",
    collection: "categories",
    singular: "categoría",
    plural: "Categorías",
    titleField: "name",
    hasSlug: true,
    schema: categorySchema,
    fields: [
      { name: "name", label: "Nombre", type: "text" },
      { name: "description", label: "Descripción", type: "text", optional: true },
      { name: "sortOrder", label: "Orden", type: "number", hint: "Menor número, más arriba." },
      { name: "showInNav", label: "Mostrar en el menú", type: "checkbox" },
      ACTIVE,
    ],
  },
  equipos: {
    kind: "equipos",
    collection: "teams",
    singular: "equipo",
    plural: "Equipos",
    titleField: "name",
    hasSlug: true,
    schema: teamSchema,
    fields: [
      { name: "name", label: "Nombre", type: "text" },
      { name: "shortName", label: "Nombre corto", type: "text", optional: true },
      {
        name: "kind",
        label: "Tipo",
        type: "select",
        options: [
          { value: "club", label: "Club" },
          { value: "national_team", label: "Selección" },
        ],
      },
      { name: "country", label: "País", type: "text", optional: true },
      ACTIVE,
    ],
  },
  temporadas: {
    kind: "temporadas",
    collection: "seasons",
    singular: "temporada",
    plural: "Temporadas",
    titleField: "label",
    hasSlug: false,
    schema: seasonSchema,
    fields: [
      {
        name: "label",
        label: "Temporada",
        type: "text",
        hint: "Un año (1986) o dos (1993/94). La década se calcula sola.",
      },
    ],
  },
  marcas: {
    kind: "marcas",
    collection: "brands",
    singular: "marca",
    plural: "Marcas",
    titleField: "name",
    hasSlug: true,
    schema: brandSchema,
    fields: [{ name: "name", label: "Nombre", type: "text" }, ACTIVE],
  },
  talles: {
    kind: "talles",
    collection: "sizes",
    singular: "talle",
    plural: "Talles",
    titleField: "label",
    hasSlug: false,
    schema: sizeSchema,
    fields: [
      { name: "label", label: "Talle", type: "text", hint: "S, XL, 10 años…" },
      {
        name: "group",
        label: "Grupo",
        type: "select",
        options: [
          { value: "adult", label: "Adulto" },
          { value: "kid", label: "Niño" },
        ],
      },
      { name: "sortOrder", label: "Orden", type: "number", hint: "Define el orden en la tienda." },
    ],
  },
  envios: {
    kind: "envios",
    collection: "shippingMethods",
    singular: "método de entrega",
    plural: "Métodos de entrega",
    titleField: "name",
    hasSlug: false,
    schema: shippingMethodSchema,
    back: { href: "/admin/configuracion", label: "Configuración" },
    fields: [
      { name: "name", label: "Nombre", type: "text", hint: "Ej.: Correo Argentino a domicilio." },
      {
        name: "kind",
        label: "Tipo",
        type: "select",
        options: [
          { value: "shipping", label: "Envío" },
          { value: "pickup", label: "Retiro en persona" },
        ],
      },
      { name: "description", label: "Descripción", type: "text", optional: true },
      {
        name: "price",
        label: "Costo (ARS)",
        type: "number",
        hint: "Solo números. 0 si no tiene costo.",
      },
      {
        name: "freeOverAmount",
        label: "Gratis desde (ARS)",
        type: "number",
        optional: true,
        hint: "Dejá 0 si no hay envío gratis.",
      },
      {
        name: "etaText",
        label: "Plazo",
        type: "text",
        optional: true,
        hint: "Ej.: 3 a 6 días hábiles.",
      },
      { name: "sortOrder", label: "Orden", type: "number" },
      { name: "isActive", label: "Disponible en el checkout", type: "checkbox" },
    ],
  },
};

export function getTaxonomy(kind: string): TaxonomyDef | null {
  return Object.hasOwn(TAXONOMIES, kind) ? TAXONOMIES[kind as TaxonomyKind] : null;
}
