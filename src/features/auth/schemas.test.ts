import { describe, expect, it } from "vitest";

import { signInSchema } from "./schemas";

describe("signInSchema", () => {
  it("normaliza el email (espacios y mayúsculas)", () => {
    const parsed = signInSchema.parse({ email: "  Dueno@Correo.COM ", password: "x" });
    expect(parsed.email).toBe("dueno@correo.com");
  });

  it("rechaza un email sin dominio", () => {
    const result = signInSchema.safeParse({ email: "juan@correo", password: "x" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Revisá el email.");
  });

  it("exige contraseña", () => {
    const result = signInSchema.safeParse({ email: "juan@correo.com", password: "" });
    expect(result.error?.issues[0]?.message).toBe("Escribí tu contraseña.");
  });

  it("rechaza datos que no son texto", () => {
    expect(signInSchema.safeParse({ email: null, password: null }).success).toBe(false);
  });
});
