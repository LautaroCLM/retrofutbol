import { describe, expect, it } from "vitest";

import { moveImage, removeImage } from "./list";

const imgs = [
  { id: "a", sortOrder: 0 },
  { id: "b", sortOrder: 1 },
  { id: "c", sortOrder: 2 },
];

describe("moveImage", () => {
  it("sube una foto y renumera", () =>
    expect(moveImage(imgs, "c", -1).map((i) => i.id)).toEqual(["a", "c", "b"]));
  it("no pasa de los extremos", () => {
    expect(moveImage(imgs, "a", -1).map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(moveImage(imgs, "c", 1).map((i) => i.id)).toEqual(["a", "b", "c"]);
  });
  it("deja sortOrder consecutivo", () =>
    expect(moveImage(imgs, "b", 1).map((i) => i.sortOrder)).toEqual([0, 1, 2]));
});

describe("removeImage", () => {
  it("quita y renumera: la siguiente pasa a portada", () => {
    const result = removeImage(imgs, "a");
    expect(result).toEqual([
      { id: "b", sortOrder: 0 },
      { id: "c", sortOrder: 1 },
    ]);
  });
});
