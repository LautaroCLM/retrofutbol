import { describe, expect, it } from "vitest";

import { sizeChartSchema } from "../schemas/taxonomy";
import { readSizeChartForm } from "./form-data";

const form = (data: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(data)) f.set(k, v);
  return f;
};

describe("readSizeChartForm", () => {
  it("acepta coma decimal y omite talles sin medidas", () => {
    const out = readSizeChartForm(form({ name: "Molde", "chest-m": "52,5", "length-m": "70" }), [
      "s",
      "m",
    ]);
    expect(out.rows).toEqual([{ sizeId: "m", chestCm: 52.5, lengthCm: 70 }]);
    expect(sizeChartSchema.safeParse(out).success).toBe(true);
  });
  it("una sola medida o texto raro no pasa la validación", () => {
    const cases: Record<string, string>[] = [
      { "chest-m": "52" },
      { "chest-m": "ancho", "length-m": "70" },
    ];
    for (const data of cases) {
      const out = readSizeChartForm(form({ name: "Molde", ...data }), ["m"]);
      expect(sizeChartSchema.safeParse(out).success).toBe(false);
    }
  });
});
