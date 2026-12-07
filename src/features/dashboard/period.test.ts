import { describe, expect, it } from "vitest";

import { dayKey, resolvePeriod } from "./period";

// 2026-12-07 02:30 en Argentina = 05:30 UTC
const NOW = Date.parse("2026-12-07T05:30:00Z");

describe("resolvePeriod", () => {
  it("hoy empieza a medianoche argentina, no UTC", () => {
    const p = resolvePeriod({ periodo: "hoy" }, NOW);
    expect(p.startMs).toBe(Date.parse("2026-12-07T03:00:00Z"));
    expect(p.days).toEqual(["2026-12-07"]);
  });
  it("de madrugada UTC todavía es el día anterior en Argentina", () => {
    const p = resolvePeriod({ periodo: "hoy" }, Date.parse("2026-12-07T01:00:00Z"));
    expect(p.days).toEqual(["2026-12-06"]);
  });
  it("7 días incluye hoy y el período anterior tiene la misma duración", () => {
    const p = resolvePeriod({}, NOW);
    expect(p.days).toHaveLength(7);
    expect(p.days.at(-1)).toBe("2026-12-07");
    expect(p.startMs - p.prevStartMs).toBe(p.endMs - p.startMs);
  });
  it("este mes arranca el día 1", () => {
    const p = resolvePeriod({ periodo: "mes" }, NOW);
    expect(p.days[0]).toBe("2026-12-01");
    expect(p.days).toHaveLength(7);
  });
  it("rango válido, e inválido cae a 7 días", () => {
    const ok = resolvePeriod({ periodo: "rango", desde: "2026-11-01", hasta: "2026-11-30" }, NOW);
    expect(ok.days).toHaveLength(30);
    for (const bad of [
      { desde: "2026-11-30", hasta: "2026-11-01" },
      { desde: "2026-02-31", hasta: "2026-03-01" },
      { desde: "2020-01-01", hasta: "2026-12-01" },
      { desde: "x", hasta: "y" },
    ]) {
      expect(resolvePeriod({ periodo: "rango", ...bad }, NOW).key).toBe("7d");
    }
  });
  it("dayKey usa hora argentina", () => {
    expect(dayKey(Date.parse("2026-12-07T02:59:00Z"))).toBe("2026-12-06");
  });
});
