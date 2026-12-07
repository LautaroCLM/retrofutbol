import { describe, expect, it } from "vitest";

import { findLowStock } from "./low-stock";
import { computeMetrics, variation } from "./metrics";

const days = ["2026-12-06", "2026-12-07"];
const at = (iso: string) => Date.parse(iso);
const line = (id: string, quantity: number, lineTotal: number) => ({
  productId: id,
  productName: `Camiseta ${id}`,
  quantity,
  lineTotal,
});

describe("computeMetrics", () => {
  const sales = [
    { createdAtMs: at("2026-12-06T15:00:00Z"), total: 100, items: [line("a", 1, 100)] },
    {
      createdAtMs: at("2026-12-07T15:00:00Z"),
      total: 250,
      items: [line("a", 2, 150), line("b", 1, 100)],
    },
  ];
  it("suma facturación, pedidos, unidades y ticket promedio", () => {
    const m = computeMetrics(sales, { days });
    expect(m).toMatchObject({ revenue: 350, orders: 2, averageTicket: 175, units: 4 });
  });
  it("reparte por día y rellena días sin ventas con cero", () => {
    const m = computeMetrics([sales[0]!], { days });
    expect(m.daily).toEqual([
      { day: "2026-12-06", revenue: 100, orders: 1 },
      { day: "2026-12-07", revenue: 0, orders: 0 },
    ]);
  });
  it("ordena los más vendidos por unidades", () => {
    const m = computeMetrics(sales, { days });
    expect(m.top.map((t) => [t.productId, t.units, t.revenue])).toEqual([
      ["a", 3, 250],
      ["b", 1, 100],
    ]);
  });
  it("sin ventas no divide por cero", () => {
    expect(computeMetrics([], { days }).averageTicket).toBe(0);
  });
});

describe("variation", () => {
  it("calcula el porcentaje y no inventa base", () => {
    expect(variation(150, 100)).toBe(50);
    expect(variation(50, 100)).toBe(-50);
    expect(variation(10, 0)).toBeNull();
  });
});

describe("findLowStock", () => {
  const sizes = new Map([
    ["m", "M"],
    ["l", "L"],
  ]);
  const product = (over = {}) => ({
    id: "p",
    name: "Boca",
    lowStockThreshold: null,
    variants: [
      { id: "1", sizeId: "m", optionLabel: null, isActive: true, stock: 0 },
      { id: "2", sizeId: "l", optionLabel: null, isActive: true, stock: 2 },
      { id: "3", sizeId: "l", optionLabel: "Parche", isActive: true, stock: 9 },
      { id: "4", sizeId: "m", optionLabel: "Retro", isActive: false, stock: 0 },
    ],
    ...over,
  });
  it("usa el umbral global y marca agotados primero; ignora talles inactivos", () => {
    const items = findLowStock([product()], sizes, 2);
    expect(items.map((i) => [i.variantLabel, i.soldOut])).toEqual([
      ["M", true],
      ["L", false],
    ]);
  });
  it("el umbral del producto pisa al global", () => {
    expect(findLowStock([product({ lowStockThreshold: 0 })], sizes, 5)).toHaveLength(1);
  });
});
