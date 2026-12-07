import { describe, expect, it } from "vitest";

import { productSchema } from "./product";
import { slug } from "./primitives";
import { decadeOf, seasonSchema } from "./taxonomy";

const variant = {
  id: "v1",
  sizeId: "m",
  optionLabel: null,
  sku: "BOCA-81-M",
  priceOverride: null,
  isActive: true,
};

const product = {
  slug: "boca-juniors-1981-titular",
  name: "Boca Juniors 1981 titular",
  description: null,
  features: [],
  categoryId: "clubes-argentinos",
  teamId: null,
  seasonId: null,
  brandId: null,
  kitType: "home" as const,
  sizeChartId: null,
  price: 85000,
  compareAtPrice: null,
  status: "draft" as const,
  isFeatured: false,
  featuredOrder: null,
  isNew: false,
  lowStockThreshold: null,
  seoTitle: null,
  seoDescription: null,
  variants: [variant],
  images: [],
};

describe("slug", () => {
  it.each(["boca-1981", "a", "retro-2"])("acepta %s", (value) => {
    expect(slug.safeParse(value).success).toBe(true);
  });
  it.each(["Boca", "boca 1981", "-boca", "boca--81", "bóca", ""])("rechaza %j", (value) => {
    expect(slug.safeParse(value).success).toBe(false);
  });
});

describe("seasonSchema y decadeOf", () => {
  it("acepta años y temporadas partidas", () => {
    expect(
      seasonSchema.safeParse({ label: "1993/94", startYear: 1993, endYear: 1994 }).success,
    ).toBe(true);
    expect(seasonSchema.safeParse({ label: "1986", startYear: 1986, endYear: null }).success).toBe(
      true,
    );
  });
  it("rechaza un cierre anterior al inicio y etiquetas mal formadas", () => {
    expect(seasonSchema.safeParse({ label: "1986", startYear: 1986, endYear: 1985 }).success).toBe(
      false,
    );
    expect(seasonSchema.safeParse({ label: "86", startYear: 1986, endYear: null }).success).toBe(
      false,
    );
  });
  it("calcula la década", () => {
    expect(decadeOf(1986)).toBe(1980);
    expect(decadeOf(2000)).toBe(2000);
  });
});

describe("productSchema", () => {
  it("acepta un producto válido", () => {
    expect(productSchema.safeParse(product).success).toBe(true);
  });

  it.each([0, -5, 100.123, Number.NaN])("rechaza el precio %s", (price) => {
    expect(productSchema.safeParse({ ...product, price }).success).toBe(false);
  });

  it("rechaza talles repetidos y SKU repetidos", () => {
    const repeated = productSchema.safeParse({
      ...product,
      variants: [variant, { ...variant, id: "v2", sku: "BOCA-81-M2" }],
    });
    expect(repeated.error?.issues[0]?.message).toBe("Ese talle ya está cargado.");

    const sameSku = productSchema.safeParse({
      ...product,
      variants: [variant, { ...variant, id: "v2", sizeId: "l" }],
    });
    expect(sameSku.error?.issues[0]?.message).toBe("Hay SKU repetidos.");
  });

  it("el precio anterior tiene que ser mayor que el actual", () => {
    const base = { ...product, price: 100 };
    expect(productSchema.safeParse({ ...base, compareAtPrice: 100 }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, compareAtPrice: 150 }).success).toBe(true);
  });

  it("no deja publicar sin talles activos", () => {
    const result = productSchema.safeParse({
      ...product,
      status: "published",
      variants: [{ ...variant, isActive: false }],
    });
    expect(result.success).toBe(false);
  });

  it("no acepta que el formulario traiga stock", () => {
    const parsed = productSchema.parse({
      ...product,
      variants: [{ ...variant, stock: 999 }],
    });
    expect(parsed.variants[0]).not.toHaveProperty("stock");
  });
});
