import { describe, expect, it } from "vitest";

import { MAX_FAVORITES, parseFavorites, toggleFavorite } from "./favorites";

describe("toggleFavorite", () => {
  it("agrega al principio y saca si ya estaba", () => {
    const one = toggleFavorite(["a-1"], "b-2");
    expect(one).toEqual(["b-2", "a-1"]);
    expect(toggleFavorite(one, "a-1")).toEqual(["b-2"]);
  });

  it("ignora ids inválidos y respeta el máximo", () => {
    expect(toggleFavorite([], "../x")).toEqual([]);
    const full = Array.from({ length: MAX_FAVORITES }, (_, i) => `p-${i}`);
    const next = toggleFavorite(full, "nueva");
    expect(next).toHaveLength(MAX_FAVORITES);
    expect(next[0]).toBe("nueva");
  });
});

describe("parseFavorites", () => {
  it("descarta lo que no encaja y los repetidos", () => {
    expect(parseFavorites('["a-1", 3, "A B", "a-1", "c"]')).toEqual(["a-1", "c"]);
  });

  it("tolera datos rotos", () => {
    expect(parseFavorites("{no")).toEqual([]);
    expect(parseFavorites('{"a":1}')).toEqual([]);
    expect(parseFavorites(null)).toEqual([]);
  });
});
