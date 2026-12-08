import { describe, expect, it } from "vitest";

import { backInStockEmail } from "@/features/notifications/back-in-stock";

import { stockAlertSchema } from "./schema";

describe("stockAlertSchema", () => {
  const base = { productId: "prueba-albiceleste-1986", variantId: "v-m", email: "  Ana@Mail.com " };

  it("normaliza el email", () => {
    expect(stockAlertSchema.parse(base).email).toBe("ana@mail.com");
  });

  it("pide talle y un email válido", () => {
    const result = stockAlertSchema.safeParse({ ...base, variantId: "", email: "ana" });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["variantId", "email"]));
  });

  it("rechaza ids con caracteres raros", () => {
    expect(stockAlertSchema.safeParse({ ...base, productId: "../orders" }).success).toBe(false);
  });
});

describe("backInStockEmail", () => {
  it("nombra la camiseta y el talle, enlaza y escapa el HTML", () => {
    const mail = backInStockEmail({
      productName: "Rossonera <'94>",
      sizeLabel: "M",
      url: "https://tienda.test/catalogo/rossonera",
    });
    expect(mail.subject).toBe("Volvió el talle M de Rossonera <'94>");
    expect(mail.text).toContain("https://tienda.test/catalogo/rossonera");
    expect(mail.html).toContain("Rossonera &lt;&#39;94&gt;");
    expect(mail.html).not.toContain("<'94>");
  });
});
