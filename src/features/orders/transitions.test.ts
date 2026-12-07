import { describe, expect, it } from "vitest";

import { allowedTransitions, canTransition, releasesStock } from "./transitions";

const transfer = { paymentMethod: "bank_transfer", shippingKind: "shipping" } as const;
const cash = { paymentMethod: "cash_on_pickup", shippingKind: "pickup" } as const;

describe("allowedTransitions", () => {
  it("transferencia con envío: pago → preparación → envío → entrega", () => {
    expect(allowedTransitions("pending_payment", transfer)).toEqual(["paid", "cancelled"]);
    expect(allowedTransitions("paid", transfer)).toEqual(["preparing", "cancelled"]);
    expect(allowedTransitions("preparing", transfer)).toEqual(["shipped", "cancelled"]);
    expect(allowedTransitions("shipped", transfer)).toEqual(["delivered"]);
  });
  it("retiro en efectivo: sin paso «pagado» y termina en listo para retirar", () => {
    expect(allowedTransitions("pending_payment", cash)).toEqual(["preparing", "cancelled"]);
    expect(allowedTransitions("preparing", cash)).toEqual(["ready_for_pickup", "cancelled"]);
    expect(allowedTransitions("ready_for_pickup", cash)).toEqual(["delivered", "cancelled"]);
  });
  it("entregado y cancelado son finales", () => {
    expect(allowedTransitions("delivered", transfer)).toEqual([]);
    expect(allowedTransitions("cancelled", transfer)).toEqual([]);
  });
  it("no se puede saltar pasos ni cancelar lo ya enviado", () => {
    expect(canTransition("pending_payment", "shipped", transfer)).toBe(false);
    expect(canTransition("paid", "delivered", transfer)).toBe(false);
    expect(canTransition("shipped", "cancelled", transfer)).toBe(false);
  });
});

describe("releasesStock", () => {
  it("solo al cancelar antes de despachar", () => {
    expect(releasesStock("pending_payment", "cancelled")).toBe(true);
    expect(releasesStock("preparing", "cancelled")).toBe(true);
    expect(releasesStock("paid", "preparing")).toBe(false);
  });
});
