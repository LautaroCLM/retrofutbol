import { describe, expect, it } from "vitest";

import { readProductForm } from "./form-data";

describe("readProductForm", () => {
  it("interpreta precio argentino, viñetas y talles", () => {
    const form = new FormData();
    form.set("name", "  Boca 1981 ");
    form.set("price", "45.000");
    form.set("compareAtPrice", "");
    form.set("features", "100% poliéster\n\n  Escudo bordado ");
    form.set("size-m", "on");
    form.set("stock-m", "3");
    form.set("stock-s", "-2");
    const result = readProductForm(form, ["s", "m"]);
    expect(result).toMatchObject({
      name: "Boca 1981",
      price: 45000,
      compareAtPrice: null,
      features: ["100% poliéster", "Escudo bordado"],
      teamId: null,
    });
    expect(result.sizes).toEqual([
      { sizeId: "s", active: false, initialStock: 0 },
      { sizeId: "m", active: true, initialStock: 3 },
    ]);
  });
  it("un precio ilegible queda en null", () => {
    const form = new FormData();
    form.set("price", "mucho");
    expect(readProductForm(form, []).price).toBeNull();
  });
});
