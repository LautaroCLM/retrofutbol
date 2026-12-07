import { describe, expect, it } from "vitest";

import { generateWithdrawalCode } from "./code";

describe("generateWithdrawalCode", () => {
  it("tiene formato ARR-XXXXXXXX sin caracteres ambiguos", () => {
    for (let i = 0; i < 200; i++) {
      expect(generateWithdrawalCode()).toMatch(/^ARR-[A-HJKMNP-Z2-9]{8}$/);
    }
  });
  it("no repite entre llamadas", () => {
    expect(new Set(Array.from({ length: 500 }, () => generateWithdrawalCode())).size).toBe(500);
  });
});
