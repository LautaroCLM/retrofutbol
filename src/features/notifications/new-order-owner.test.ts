import { describe, expect, it } from "vitest";

import { newOrderOwnerEmail, type NewOrderForOwner } from "./new-order-owner";

const order: NewOrderForOwner = {
  number: "TRF-000042",
  customerName: "Ana <b>",
  customerEmail: "ana@mail.com",
  customerPhone: "11 2233 4455",
  items: [
    { productName: "Albiceleste '86", variantLabel: "M", quantity: 2, lineTotal: 179800 },
    { productName: "Rossonera '94", variantLabel: "L", quantity: 1, lineTotal: 92000 },
  ],
  total: 271800,
  paymentMethod: "bank_transfer",
  shippingName: "Envío a domicilio",
  shippingPlace: "Rosario, Santa Fe",
  notes: null,
  adminUrl: "https://tienda.test/admin/pedidos/abc",
  whatsappUrl: "https://wa.me/5491122334455",
};

describe("newOrderOwnerEmail", () => {
  it("resume el pedido en el asunto", () => {
    expect(newOrderOwnerEmail(order).subject).toMatch(
      /^Pedido nuevo TRF-000042: .+ \(3 camisetas\)$/,
    );
  });

  it("incluye detalle, entrega, pago y enlaces", () => {
    const { text } = newOrderOwnerEmail(order);
    expect(text).toContain("2 × Albiceleste '86 (M)");
    expect(text).toContain("Entrega: Envío a domicilio — Rosario, Santa Fe");
    expect(text).toContain("Pago: Transferencia bancaria");
    expect(text).toContain("https://tienda.test/admin/pedidos/abc");
    expect(text).toContain("https://wa.me/5491122334455");
  });

  it("escapa el HTML de lo que escribe el cliente", () => {
    const { html } = newOrderOwnerEmail({ ...order, notes: "<script>x</script>" });
    expect(html).toContain("Ana &lt;b&gt;");
    expect(html).not.toContain("<script>");
  });
});
