import { describe, expect, it } from "vitest";

import { buildVariants, skuFor, type StoredVariant } from "./variants";

const sizes = [
  { id: "m", label: "M", sortOrder: 2 },
  { id: "s", label: "S", sortOrder: 1 },
];

describe("skuFor", () => {
  it("combina producto y talle en mayúsculas", () =>
    expect(skuFor("boca-1981-titular", "10 años")).toBe("BOCA-1981-TITULAR-10-ANOS"));
  it("no pasa de 40 caracteres", () =>
    expect(skuFor("a".repeat(100), "XL").length).toBeLessThanOrEqual(40));
});

describe("buildVariants", () => {
  it("crea los talles tildados en orden, con stock 0 y stock inicial aparte", () => {
    const { variants, initialStock } = buildVariants(
      "boca",
      sizes,
      [
        { sizeId: "m", active: true, initialStock: 4 },
        { sizeId: "s", active: true, initialStock: 0 },
      ],
      [],
    );
    expect(variants.map((v) => v.sizeId)).toEqual(["s", "m"]);
    expect(variants.every((v) => v.stock === 0)).toBe(true);
    expect(initialStock).toEqual([{ variantId: "v-m", quantity: 4 }]);
  });

  it("destildar un talle existente lo desactiva sin perder el stock", () => {
    const existing: StoredVariant[] = [
      {
        id: "v-s",
        sizeId: "s",
        optionLabel: null,
        sku: "BOCA-S",
        priceOverride: null,
        isActive: true,
        stock: 7,
      },
    ];
    const { variants, initialStock } = buildVariants(
      "boca",
      sizes,
      [{ sizeId: "s", active: false, initialStock: 99 }],
      existing,
    );
    expect(variants).toHaveLength(1);
    expect(variants[0]).toMatchObject({ isActive: false, stock: 7 });
    expect(initialStock).toEqual([]);
  });

  it("ignora talles que no existen en el catálogo", () => {
    const { variants } = buildVariants(
      "x",
      sizes,
      [{ sizeId: "zz", active: true, initialStock: 1 }],
      [],
    );
    expect(variants).toEqual([]);
  });
});
