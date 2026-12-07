import { z } from "zod";

import { name, optionalText, slug } from "./primitives";

export const categorySchema = z.object({
  name: name(80),
  slug,
  description: optionalText(500),
  parentId: z.string().min(1).nullable(),
  sortOrder: z.number().int().min(0).max(10_000),
  showInNav: z.boolean(),
  isActive: z.boolean(),
});

export const teamSchema = z.object({
  name: name(80),
  slug,
  shortName: optionalText(30),
  kind: z.enum(["club", "national_team"]),
  country: optionalText(60),
  isActive: z.boolean(),
});

/** `label` es '1986' o '1993/94'. La década se calcula, no se carga. */
export const seasonSchema = z
  .object({
    label: z.string().regex(/^\d{4}(\/\d{2})?$/, { error: "Usá 1986 o 1993/94." }),
    startYear: z.number().int().min(1880).max(2100),
    endYear: z.number().int().min(1880).max(2100).nullable(),
  })
  .refine((s) => s.endYear === null || s.endYear >= s.startYear, {
    error: "El año de cierre no puede ser anterior al de inicio.",
    path: ["endYear"],
  });

export const brandSchema = z.object({ name: name(60), slug, isActive: z.boolean() });

export const sizeSchema = z.object({
  label: name(20),
  group: z.enum(["adult", "kid"]),
  sortOrder: z.number().int().min(0).max(1_000),
});

/** Medidas por talle del molde. Se cargan una vez y se asignan a muchos productos. */
export const sizeChartSchema = z.object({
  name: name(80),
  rows: z
    .array(
      z.object({
        sizeId: z.string().min(1),
        chestCm: z.number().positive().max(200),
        lengthCm: z.number().positive().max(200),
      }),
    )
    .max(30),
  notes: optionalText(500),
});

/** Década de una temporada: 1986 → 1980. */
export function decadeOf(startYear: number) {
  return Math.floor(startYear / 10) * 10;
}
