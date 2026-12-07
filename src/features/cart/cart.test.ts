import { describe, expect, it } from "vitest";

import { addItem, parseCart, removeItem, setQuantity, totalQuantity } from "./cart";

const a = { productId: "p", variantId: "v1", quantity: 1 };

describe("cart", () => {
  it("agregar el mismo talle suma la cantidad, con tope", () => {
    expect(addItem([a], { ...a, quantity: 2 })[0]?.quantity).toBe(3);
    expect(addItem([{ ...a, quantity: 9 }], { ...a, quantity: 5 })[0]?.quantity).toBe(10);
  });
  it("cantidad cero quita la línea", () => expect(setQuantity([a], "v1", 0)).toEqual([]));
  it("quitar y contar", () => {
    const items = [a, { productId: "p", variantId: "v2", quantity: 3 }];
    expect(totalQuantity(items)).toBe(4);
    expect(removeItem(items, "v1")).toHaveLength(1);
  });
});

describe("parseCart", () => {
  it("lee un carrito válido", () => expect(parseCart(JSON.stringify([a]))).toEqual([a]));
  it("descarta basura, duplicados y cantidades locas", () => {
    const raw = JSON.stringify([
      a,
      a,
      { productId: 1 },
      null,
      { ...a, variantId: "v9", quantity: 999 },
      "x",
    ]);
    expect(parseCart(raw)).toEqual([a, { productId: "p", variantId: "v9", quantity: 10 }]);
  });
  it("tolera JSON roto o ausente", () => {
    expect(parseCart("{no")).toEqual([]);
    expect(parseCart(null)).toEqual([]);
    expect(parseCart('{"a":1}')).toEqual([]);
  });
});
