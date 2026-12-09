import { describe, expect, it } from "vitest";

import {
  reasonsFor,
  restockCsv,
  restockList,
  stockValue,
  suggestQuantity,
  type RestockVariant,
} from "./restock";

function v(over: Partial<RestockVariant> & { variantId: string }): RestockVariant {
  return {
    productId: "boca-1981",
    productName: "Boca 1981",
    published: true,
    label: over.variantId.toUpperCase(),
    sizeOrder: 1,
    stock: 5,
    threshold: 2,
    price: 40_000,
    cost: 15_000,
    sold: 0,
    waiting: 0,
    ...over,
  };
}

describe("reposición", () => {
  it("sugiere llegar por encima del mínimo", () => {
    expect(suggestQuantity(v({ variantId: "s", stock: 0, threshold: 2 }))).toBe(3);
    expect(suggestQuantity(v({ variantId: "m", stock: 2, threshold: 2 }))).toBe(1);
    expect(suggestQuantity(v({ variantId: "l", stock: 5, threshold: 2 }))).toBe(0);
  });

  it("cubre lo vendido en la ventana y a todos los que esperan", () => {
    expect(suggestQuantity(v({ variantId: "s", stock: 3, sold: 10 }))).toBe(7);
    expect(suggestQuantity(v({ variantId: "m", stock: 0, waiting: 6 }))).toBe(6);
  });

  it("explica por qué conviene pedir", () => {
    expect(reasonsFor(v({ variantId: "s", stock: 0, waiting: 2 }))).toEqual(["agotado", "esperan"]);
    expect(reasonsFor(v({ variantId: "m", stock: 2, sold: 4 }))).toEqual(["bajo", "se-vende"]);
    expect(reasonsFor(v({ variantId: "l", stock: 9 }))).toEqual([]);
  });

  it("deja afuera borradores y talles sin necesidad, y ordena por urgencia", () => {
    const list = restockList([
      v({ variantId: "ok", stock: 9 }),
      v({ variantId: "borrador", stock: 0, published: false }),
      v({ variantId: "bajo", stock: 1, productName: "Arsenal" }),
      v({ variantId: "agotado", stock: 0 }),
      v({ variantId: "esperan", stock: 0, waiting: 3 }),
    ]);
    expect(list.map((l) => l.variantId)).toEqual(["esperan", "agotado", "bajo"]);
    expect(list[0]?.suggestedCost).toBe(45_000);
  });

  it("valúa el stock y separa lo que no tiene costo", () => {
    const value = stockValue([
      v({ variantId: "s", stock: 2, price: 40_000, cost: 15_000 }),
      v({ variantId: "m", stock: -1 }),
      v({ variantId: "l", stock: 3, price: 30_000, cost: null, productId: "river" }),
    ]);
    expect(value).toEqual({
      units: 5,
      atCost: 30_000,
      atPrice: 170_000,
      margin: 50_000,
      unitsWithoutCost: 3,
      productsWithoutCost: 1,
    });
  });

  it("arma la lista de compra para Excel", () => {
    const [header, line] = restockCsv(restockList([v({ variantId: "s", stock: 0 })])).split("\r\n");
    expect(header).toBe(
      "Camiseta;Talle;Stock;Mínimo;Vendidas (60 días);Esperan aviso;Pedir;Costo unitario;Costo estimado;Motivo",
    );
    expect(line).toBe("Boca 1981;S;0;2;0;0;3;15000;45000;Agotado");
  });
});
