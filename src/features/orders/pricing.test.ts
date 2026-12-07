import { describe, expect, it } from "vitest";

import { priceOrder, type PricingProduct } from "./pricing";

const product: PricingProduct = {
  id: "boca",
  name: "Boca 1981",
  status: "published",
  price: 85000,
  coverPath: "products/boca/a.webp",
  variants: [
    { id: "v-m", isActive: true, priceOverride: null, stock: 2, label: "M" },
    { id: "v-l", isActive: true, priceOverride: 80000, stock: 5, label: "L" },
    { id: "v-xl", isActive: false, priceOverride: null, stock: 9, label: "XL" },
  ],
};
const products = new Map([["boca", product]]);
const ship = { kind: "shipping" as const, price: 6000, freeOverAmount: 200000 };
const pickup = { kind: "pickup" as const, price: 0, freeOverAmount: null };
const line = (variantId: string, quantity: number) => ({ productId: "boca", variantId, quantity });
const base = {
  products,
  shipping: ship,
  paymentMethod: "bank_transfer" as const,
  transferDiscountPercent: 0,
};

describe("priceOrder", () => {
  it("toma el precio de la base y usa el precio por talle", () => {
    const r = priceOrder({ ...base, lines: [line("v-m", 1), line("v-l", 1)] });
    expect(r).toMatchObject({ ok: true, subtotal: 165000, shippingTotal: 6000, total: 171000 });
  });
  it("suma las líneas repetidas antes de validar el stock", () => {
    const r = priceOrder({ ...base, lines: [line("v-m", 2), line("v-m", 1)] });
    expect(r).toEqual({
      ok: false,
      problems: [{ variantId: "v-m", reason: "out_of_stock", available: 2 }],
    });
  });
  it("rechaza talles inactivos, inexistentes y productos no publicados", () => {
    expect(priceOrder({ ...base, lines: [line("v-xl", 1)] })).toMatchObject({ ok: false });
    expect(
      priceOrder({ ...base, lines: [{ productId: "x", variantId: "v-m", quantity: 1 }] }),
    ).toMatchObject({ ok: false });
    const draft = new Map([["boca", { ...product, status: "draft" }]]);
    expect(priceOrder({ ...base, products: draft, lines: [line("v-m", 1)] })).toMatchObject({
      ok: false,
    });
  });
  it("envío gratis desde el monto configurado", () => {
    const r = priceOrder({ ...base, lines: [line("v-l", 3)] });
    expect(r).toMatchObject({ ok: true, subtotal: 240000, shippingTotal: 0 });
  });
  it("retiro en persona no cobra envío", () => {
    expect(priceOrder({ ...base, shipping: pickup, lines: [line("v-m", 1)] })).toMatchObject({
      shippingTotal: 0,
    });
  });
  it("descuento por transferencia solo con transferencia", () => {
    const withDiscount = { ...base, transferDiscountPercent: 10, shipping: pickup };
    expect(priceOrder({ ...withDiscount, lines: [line("v-m", 1)] })).toMatchObject({
      discountTotal: 8500,
      total: 76500,
    });
    expect(
      priceOrder({ ...withDiscount, paymentMethod: "cash_on_pickup", lines: [line("v-m", 1)] }),
    ).toMatchObject({ discountTotal: 0, total: 85000 });
  });
  it("efectivo solo si se retira", () => {
    expect(
      priceOrder({ ...base, paymentMethod: "cash_on_pickup", lines: [line("v-m", 1)] }),
    ).toMatchObject({ ok: false });
  });
  it("no acepta una bolsa vacía", () => {
    expect(priceOrder({ ...base, lines: [] })).toEqual({
      ok: false,
      error: "La bolsa está vacía.",
    });
  });
});
