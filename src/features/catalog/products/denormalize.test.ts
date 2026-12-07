import { describe, expect, it } from "vitest";

import { denormalize } from "./denormalize";

describe("denormalize", () => {
  it("copia nombres, década, stock y precio mínimo", () => {
    const result = denormalize(
      { price: 50000 },
      {
        category: { slug: "clubes" },
        team: { name: "Boca" },
        season: { label: "1981", startYear: 1981 },
        brand: null,
      },
      [
        { stock: 2, isActive: true, priceOverride: 45000 },
        { stock: 5, isActive: true, priceOverride: null },
        { stock: 9, isActive: false, priceOverride: 1 },
      ],
    );
    expect(result).toEqual({
      teamName: "Boca",
      seasonLabel: "1981",
      decade: 1980,
      brandName: null,
      categorySlug: "clubes",
      totalStock: 7,
      minPrice: 45000,
    });
  });
  it("sin talles activos usa el precio base", () =>
    expect(
      denormalize({ price: 100 }, { category: null, team: null, season: null, brand: null }, [])
        .minPrice,
    ).toBe(100));
});
