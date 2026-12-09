import { describe, expect, it } from "vitest";

import { checkMovement } from "./movements";
import {
  differences,
  encodeLine,
  parseCount,
  parseCountForm,
  summarize,
  type CountLine,
} from "./count";

const line = (variantId: string, expected: number, counted: number): CountLine => ({
  productId: "boca-1981",
  variantId,
  expected,
  counted,
});

describe("conteo físico", () => {
  it("acepta solo enteros de 0 a 9.999", () => {
    expect(parseCount(" 7 ")).toBe(7);
    expect(parseCount("0")).toBe(0);
    expect(parseCount("")).toBeNull();
    expect(parseCount("-1")).toBeNull();
    expect(parseCount("2.5")).toBeNull();
    expect(parseCount("10000")).toBeNull();
  });

  it("resume lo que coincide, lo que falta y lo que sobra", () => {
    const lines = [line("v-s", 3, 3), line("v-m", 5, 2), line("v-l", 1, 4)];
    expect(summarize(lines)).toEqual({ counted: 3, matching: 1, missing: 3, surplus: 3 });
    expect(differences(lines).map((l) => l.variantId)).toEqual(["v-m", "v-l"]);
  });

  it("lee el formulario, ignora lo inválido y no repite talles", () => {
    const form = new FormData();
    form.append("linea", encodeLine(line("v-m", 5, 2)));
    form.append("linea", encodeLine(line("v-m", 5, 9)));
    form.append("linea", "boca-1981|v-l|1|-3");
    form.append("linea", "../otra|v-s|1|2");
    expect(parseCountForm(form)).toEqual([line("v-m", 5, 2)]);
  });

  it("un movimiento de conteo puede sumar o restar sin nota, pero nunca dejar negativo", () => {
    expect(checkMovement("count", -3, 5, null)).toEqual({ ok: true, stockAfter: 2 });
    expect(checkMovement("count", 2, 0, null)).toEqual({ ok: true, stockAfter: 2 });
    expect(checkMovement("count", -6, 5, null).ok).toBe(false);
  });
});
