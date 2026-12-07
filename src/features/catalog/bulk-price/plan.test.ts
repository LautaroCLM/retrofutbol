import { describe, expect, it } from "vitest";

import { adjustAmount, parsePercent, planPrices } from "./plan";

const product = {
  price: 85_000,
  compareAtPrice: 100_000,
  variants: [
    { id: "a", priceOverride: null, isActive: true },
    { id: "b", priceOverride: 90_000, isActive: true },
    { id: "c", priceOverride: 10_000, isActive: false },
  ],
};

describe("adjustAmount", () => {
  it("sube, baja y redondea", () => {
    expect(adjustAmount(85_000, 10, 1)).toBe(93_500);
    expect(adjustAmount(85_000, 10, 1000)).toBe(94_000);
    expect(adjustAmount(85_000, -10, 500)).toBe(76_500);
  });
  it("nunca baja de un múltiplo de redondeo", () => {
    expect(adjustAmount(100, -90, 500)).toBe(500);
  });
});

describe("planPrices", () => {
  it("ajusta precio, talles y oferta; el mínimo ignora talles inactivos", () => {
    const next = planPrices(product, 10, 100);
    expect(next.price).toBe(93_500);
    expect(next.compareAtPrice).toBe(110_000);
    expect(next.variants.map((v) => v.priceOverride)).toEqual([null, 99_000, 11_000]);
    expect(next.minPrice).toBe(93_500);
  });
  it("quita la oferta si al redondear deja de ser mayor", () => {
    const next = planPrices({ ...product, compareAtPrice: 85_100 }, 1, 1000);
    expect(next.compareAtPrice).toBeNull();
  });
});

describe("parsePercent", () => {
  it("acepta coma y rechaza cero, extremos y texto", () => {
    expect(parsePercent("12,5")).toBe(12.5);
    expect(parsePercent("-10%")).toBe(-10);
    for (const bad of ["0", "-95", "600", "", "diez"]) expect(parsePercent(bad)).toBeNull();
  });
});
