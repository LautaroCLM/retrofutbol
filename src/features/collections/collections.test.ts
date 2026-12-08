import { describe, expect, it } from "vitest";

import type { StoreProduct } from "@/features/storefront/types";

import { resolveCollections } from "./resolve";
import { collectionSchema, readCollectionForm } from "./schema";

const product = (id: string) => ({ id, name: id, images: [] }) as unknown as StoreProduct;

describe("resolveCollections", () => {
  it("respeta el orden elegido y saca lo que no está publicado", () => {
    const [c] = resolveCollections(
      [{ id: "mx-86", name: "México 86", description: null, productIds: ["b", "x", "a"] }],
      [product("a"), product("b")],
    );
    expect(c?.products.map((p) => p.id)).toEqual(["b", "a"]);
  });

  it("no muestra una colección sin camisetas visibles", () => {
    const list = resolveCollections(
      [{ id: "vacia", name: "Vacía", description: null, productIds: ["x"] }],
      [product("a")],
    );
    expect(list).toEqual([]);
  });
});

describe("collectionSchema", () => {
  const form = (entries: [string, string][]) => {
    const f = new FormData();
    for (const [k, v] of entries) f.append(k, v);
    return readCollectionForm(f);
  };

  it("lee el formulario, quita repetidos y deja la descripción vacía en null", () => {
    const parsed = collectionSchema.parse(
      form([
        ["name", " México 86 "],
        ["description", "  "],
        ["productIds", "a"],
        ["productIds", "a"],
        ["productIds", "b"],
        ["isActive", "on"],
      ]),
    );
    expect(parsed).toMatchObject({
      name: "México 86",
      description: null,
      productIds: ["a", "b"],
      isActive: true,
      sortOrder: 0,
    });
  });

  it("pide al menos una camiseta y un nombre", () => {
    expect(collectionSchema.safeParse(form([["name", "Ok ok"]])).success).toBe(false);
    expect(collectionSchema.safeParse(form([["productIds", "a"]])).success).toBe(false);
  });
});
