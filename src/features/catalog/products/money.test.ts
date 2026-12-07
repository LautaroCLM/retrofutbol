import { describe, expect, it } from "vitest";

import { parseMoney } from "./money";

describe("parseMoney", () => {
  it.each([
    ["45000", 45000],
    ["45.000", 45000],
    ["1.234.567", 1234567],
    ["45.000,50", 45000.5],
    ["$ 1.234,5", 1234.5],
    ["99.5", 99.5],
  ])("%s → %s", (text, expected) => expect(parseMoney(text)).toBe(expected));

  it.each(["", "abc", "12,345,6", "-5", "1,2,3"])("rechaza %j", (text) =>
    expect(parseMoney(text)).toBeNull(),
  );
});
