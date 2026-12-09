import { describe, expect, it } from "vitest";

import { customerWhatsappUrl, reviewRequestWhatsappUrl } from "./whatsapp";

const base = (u: string | null) => u?.split("?")[0];

describe("customerWhatsappUrl", () => {
  it("normaliza formatos comunes de un celular argentino", () => {
    for (const phone of ["1155551234", "011 5555-1234", "+54 9 11 5555-1234", "54 11 5555 1234"]) {
      expect(base(customerWhatsappUrl(phone, "TRF-000001"))).toBe("https://wa.me/5491155551234");
    }
  });
  it("incluye el número de pedido en el mensaje", () => {
    expect(customerWhatsappUrl("1155551234", "TRF-000007")).toContain("TRF-000007");
  });
  it("devuelve null si no parece un teléfono", () => {
    expect(customerWhatsappUrl("123", "TRF-000001")).toBeNull();
    expect(customerWhatsappUrl("", "TRF-000001")).toBeNull();
  });
});

describe("reviewRequestWhatsappUrl", () => {
  it("saluda por el nombre y manda el link del pedido", () => {
    const url = reviewRequestWhatsappUrl(
      "1155551234",
      "ana pérez",
      "https://x.test/pedido/abc#opinion",
    );
    expect(base(url)).toBe("https://wa.me/5491155551234");
    const text = decodeURIComponent(url!.split("text=")[1]!);
    expect(text).toContain("¡Hola ana!");
    expect(text).toContain("https://x.test/pedido/abc#opinion");
  });
  it("devuelve null si no parece un teléfono", () => {
    expect(reviewRequestWhatsappUrl("12", "Ana", "https://x.test")).toBeNull();
  });
});
