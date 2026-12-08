import { describe, expect, it } from "vitest";

import { parseIds, pushFirst } from "./ids";

describe("pushFirst", () => {
  it("pone el id primero sin repetirlo", () => {
    expect(pushFirst(["a", "b", "c"], "c", 5)).toEqual(["c", "a", "b"]);
  });

  it("recorta al máximo y deja igual la lista si ya estaba primero", () => {
    expect(pushFirst(["a", "b"], "z", 2)).toEqual(["z", "a"]);
    const same = ["a", "b"];
    expect(pushFirst(same, "a", 5)).toBe(same);
  });

  it("ignora ids inválidos", () => {
    expect(pushFirst(["a"], "A B", 5)).toEqual(["a"]);
  });
});

describe("parseIds", () => {
  it("respeta el máximo", () => {
    expect(parseIds('["a","b","c"]', 2)).toEqual(["a", "b"]);
  });
});
