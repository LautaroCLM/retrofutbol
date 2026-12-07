import { describe, expect, it } from "vitest";

import { checkMovement, totalStock } from "./movements";

describe("checkMovement", () => {
  it("suma una reposición", () =>
    expect(checkMovement("restock", 5, 2, null)).toEqual({ ok: true, stockAfter: 7 }));
  it("no deja el stock negativo", () => {
    const r = checkMovement("sale_reservation", -3, 2, null);
    expect(r.ok).toBe(false);
  });
  it("rechaza cantidad cero o con decimales", () => {
    expect(checkMovement("restock", 0, 1, null).ok).toBe(false);
    expect(checkMovement("restock", 1.5, 1, null).ok).toBe(false);
  });
  it("una reposición no puede restar ni una reserva sumar", () => {
    expect(checkMovement("restock", -1, 5, null).ok).toBe(false);
    expect(checkMovement("sale_reservation", 1, 5, null).ok).toBe(false);
  });
  it("el ajuste exige nota", () => {
    expect(checkMovement("adjustment", -1, 5, "  ").ok).toBe(false);
    expect(checkMovement("adjustment", -1, 5, "Se dañó")).toEqual({ ok: true, stockAfter: 4 });
  });
});

describe("totalStock", () => {
  it("cuenta solo talles activos", () =>
    expect(
      totalStock([
        { stock: 3, isActive: true },
        { stock: 9, isActive: false },
      ]),
    ).toBe(3));
});
