import { describe, expect, it } from "vitest";

import { applyFilters, buildFacets, normalize, parseFilters } from "./filters";
import type { StoreProduct } from "./types";

const base: StoreProduct = {
  id: "x",
  name: "X",
  description: null,
  features: [],
  categoryId: "clubes",
  categorySlug: "clubes",
  teamId: "boca",
  teamName: "Boca Juniors",
  seasonLabel: "1981",
  decade: 1980,
  brandName: null,
  kitType: "home",
  sizeChartId: null,
  price: 100,
  compareAtPrice: null,
  minPrice: 100,
  isNew: false,
  isFeatured: false,
  totalStock: 5,
  publishedAtMs: 1,
  soldUnits: 0,
  sizes: [
    { variantId: "v-m", priceOverride: null, sizeId: "m", label: "M", stock: 5, sortOrder: 2 },
  ],
  images: [],
  seoTitle: null,
  seoDescription: null,
};
const make = (over: Partial<StoreProduct>): StoreProduct => ({ ...base, ...over });

const catalog = [
  make({ id: "boca81", name: "Boca 1981 Titular", publishedAtMs: 3 }),
  make({
    id: "velez94",
    name: "Vélez 1994",
    teamId: "velez",
    teamName: "Vélez Sarsfield",
    seasonLabel: "1994",
    decade: 1990,
    price: 200,
    minPrice: 200,
    publishedAtMs: 2,
    sizes: [
      { variantId: "v-l", priceOverride: null, sizeId: "l", label: "L", stock: 0, sortOrder: 3 },
    ],
    totalStock: 0,
  }),
  make({
    id: "arg86",
    name: "Argentina 1986",
    teamId: "arg",
    teamName: "Argentina",
    decade: 1980,
    kitType: "away",
    categoryId: "selecciones",
    minPrice: 150,
    price: 150,
    publishedAtMs: 1,
  }),
];
const f = (q: Record<string, string | string[]>) => parseFilters(q);

describe("parseFilters", () => {
  it("ignora basura de la URL", () => {
    const parsed = f({
      epoca: ["abc", "1980"],
      desde: "-5",
      hasta: "x",
      orden: "hack",
      pagina: "-1",
    });
    expect(parsed).toMatchObject({
      decades: [1980],
      min: null,
      max: null,
      sort: "nuevas",
      page: 1,
    });
  });
});

describe("applyFilters", () => {
  it("la búsqueda tolera tildes y mayúsculas", () => {
    expect(applyFilters(catalog, f({ q: "velez" })).map((p) => p.id)).toEqual(["velez94"]);
    expect(applyFilters(catalog, f({ q: "BOCA 81" })).map((p) => p.id)).toEqual(["boca81"]);
  });
  it("combina filtros: década y tipo", () => {
    expect(applyFilters(catalog, f({ epoca: "1980", tipo: "away" })).map((p) => p.id)).toEqual([
      "arg86",
    ]);
  });
  it("talle: solo cuenta los que tienen stock", () => {
    expect(applyFilters(catalog, f({ talle: "l" }))).toEqual([]);
    expect(applyFilters(catalog, f({ talle: "m" })).length).toBe(2);
  });
  it("rango de precio y solo con stock", () => {
    expect(
      applyFilters(catalog, f({ desde: "120", hasta: "250" }))
        .map((p) => p.id)
        .sort(),
    ).toEqual(["arg86", "velez94"]);
    expect(applyFilters(catalog, f({ stock: "1" })).map((p) => p.id)).not.toContain("velez94");
  });
  it("ordena por precio y por novedad", () => {
    expect(applyFilters(catalog, f({ orden: "menor-precio" })).map((p) => p.id)).toEqual([
      "boca81",
      "arg86",
      "velez94",
    ]);
    expect(applyFilters(catalog, f({})).map((p) => p.id)).toEqual(["boca81", "velez94", "arg86"]);
  });
});

describe("buildFacets / normalize", () => {
  it("cuenta por década y equipo", () => {
    const facets = buildFacets(catalog);
    expect(facets.decades).toEqual([
      { value: 1980, count: 2 },
      { value: 1990, count: 1 },
    ]);
    expect(facets.teams.find((t) => t.id === "boca")?.count).toBe(1);
    expect(facets.maxPrice).toBe(200);
  });
  it("normalize quita tildes", () => expect(normalize("Vélez Ñandú")).toBe("velez nandu"));
});

describe("orden «más vendidas»", () => {
  it("ordena por unidades y desempata por novedad", () => {
    const list = [
      { ...catalog[0]!, id: "a", soldUnits: 1, publishedAtMs: 1 },
      { ...catalog[0]!, id: "b", soldUnits: 5, publishedAtMs: 1 },
      { ...catalog[0]!, id: "c", soldUnits: 1, publishedAtMs: 9 },
    ];
    expect(applyFilters(list, f({ orden: "mas-vendidas" })).map((p) => p.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });
});
