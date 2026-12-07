import { z } from "zod";

import { money, name, optionalText, slug } from "./primitives";

export const KIT_TYPES = ["home", "away", "third", "goalkeeper", "training", "other"] as const;
export const PRODUCT_STATUSES = ["draft", "published", "archived"] as const;

/**
 * Talle de un producto. Viven dentro del documento del producto: una sola lectura trae todos los
 * talles y el stock se descuenta con una transacción sobre ese documento.
 * El stock NO se edita desde el formulario: lo cambian solo las funciones de inventario (3.3).
 */
export const variantSchema = z.object({
  id: z.string().min(1),
  sizeId: z.string().min(1),
  optionLabel: optionalText(40),
  sku: z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,39}$/, { error: "Mayúsculas, números y guiones." }),
  priceOverride: money.nullable(),
  isActive: z.boolean(),
});

export const imageSchema = z.object({
  id: z.string().min(1),
  storagePath: z.string().regex(/^products\/[^/]+\/[^/]+$/),
  alt: z.string().trim().max(200),
  sortOrder: z.number().int().min(0),
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
  blurDataUrl: z.string().max(2000).nullable(),
});

/** Datos editables de un producto. Las fechas de publicación y archivo las fija el servidor. */
export const productSchema = z
  .object({
    slug,
    name: name(120),
    description: optionalText(5000),
    features: z.array(z.string().trim().min(1).max(200)).max(20),
    categoryId: z.string().min(1),
    teamId: z.string().min(1).nullable(),
    seasonId: z.string().min(1).nullable(),
    brandId: z.string().min(1).nullable(),
    kitType: z.enum(KIT_TYPES),
    sizeChartId: z.string().min(1).nullable(),
    price: money,
    compareAtPrice: money.nullable(),
    status: z.enum(PRODUCT_STATUSES),
    isFeatured: z.boolean(),
    featuredOrder: z.number().int().min(0).nullable(),
    isNew: z.boolean(),
    lowStockThreshold: z.number().int().min(0).max(1_000).nullable(),
    seoTitle: optionalText(70),
    seoDescription: optionalText(170),
    variants: z.array(variantSchema).max(40),
    images: z.array(imageSchema).max(12),
  })
  .superRefine((p, ctx) => {
    const seen = new Set<string>();
    for (const [i, v] of p.variants.entries()) {
      const key = `${v.sizeId}|${v.optionLabel ?? ""}`;
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "sizeId"],
          message: "Ese talle ya está cargado.",
        });
      }
      seen.add(key);
    }
    if (new Set(p.variants.map((v) => v.sku)).size !== p.variants.length) {
      ctx.addIssue({ code: "custom", path: ["variants"], message: "Hay SKU repetidos." });
    }
    if (p.compareAtPrice !== null && p.compareAtPrice <= p.price) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPrice"],
        message: "Tiene que ser mayor que el precio actual.",
      });
    }
    if (p.status === "published" && p.variants.every((v) => !v.isActive)) {
      ctx.addIssue({
        code: "custom",
        path: ["status"],
        message: "Para publicar, cargá al menos un talle activo.",
      });
    }
  });

export type ProductInput = z.infer<typeof productSchema>;
