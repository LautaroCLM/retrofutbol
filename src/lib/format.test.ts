import { describe, expect, it } from "vitest";

import { discountPercent, formatPrice } from "./format";

describe("formatPrice", () => {
  it("usa punto de miles y signo separado", () => {
    expect(formatPrice(85000)).toBe("$ 85.000");
    expect(formatPrice(1250000)).toBe("$ 1.250.000");
  });
});

describe("discountPercent", () => {
  it("calcula el descuento redondeado", () => {
    expect(discountPercent(85000, 95000)).toBe(11);
  });

  it("no hay oferta si el precio anterior no es mayor", () => {
    expect(discountPercent(85000, 85000)).toBeNull();
    expect(discountPercent(85000, 80000)).toBeNull();
    expect(discountPercent(85000, null)).toBeNull();
    expect(discountPercent(0, 1000)).toBeNull();
  });
});
