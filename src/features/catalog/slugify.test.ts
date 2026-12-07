import { describe, expect, it } from "vitest";

import { slugify } from "./slugify";

describe("slugify", () => {
  it("quita tildes y símbolos", () => {
    expect(slugify("Boca Juniors")).toBe("boca-juniors");
    expect(slugify("  Año 1993/94 ")).toBe("ano-1993-94");
    expect(slugify("10 años")).toBe("10-anos");
  });
  it("devuelve vacío si no hay nada utilizable", () => {
    expect(slugify("¡¡¡")).toBe("");
  });
});
