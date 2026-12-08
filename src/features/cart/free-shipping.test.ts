import { describe, expect, it } from "vitest";

import { freeShippingProgress, pickFreeShipping } from "./free-shipping";

const m = (name: string, kind: string, freeOverAmount: number | null) => ({
  name,
  kind,
  freeOverAmount,
});

describe("pickFreeShipping", () => {
  it("toma el umbral más bajo entre los envíos a domicilio", () => {
    expect(
      pickFreeShipping([
        m("Retiro", "pickup", 1),
        m("Correo", "shipping", 150000),
        m("Moto", "shipping", 90000),
      ]),
    ).toEqual({ threshold: 90000, methodName: "Moto" });
  });

  it("no nombra el método si hay un solo envío a domicilio", () => {
    expect(pickFreeShipping([m("Correo", "shipping", 150000)])).toEqual({
      threshold: 150000,
      methodName: null,
    });
  });

  it("devuelve null si ningún envío lo ofrece", () => {
    expect(pickFreeShipping([m("Correo", "shipping", null), m("Retiro", "pickup", 5)])).toBeNull();
  });
});

describe("freeShippingProgress", () => {
  it("calcula lo que falta y el avance", () => {
    expect(freeShippingProgress(30000, 120000)).toEqual({
      missing: 90000,
      percent: 25,
      reached: false,
    });
  });

  it("llega al 100 % al alcanzarlo o pasarlo", () => {
    expect(freeShippingProgress(150000, 120000)).toEqual({
      missing: 0,
      percent: 100,
      reached: true,
    });
  });
});
