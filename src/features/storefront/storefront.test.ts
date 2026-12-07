import { describe, expect, it } from "vitest";

import { parseFilters } from "./filters";
import { catalogHref } from "./query-string";
import { relatedProducts } from "./related";
import type { StoreProduct } from "./types";

const p = (id: string, teamId: string | null, decade: number | null): StoreProduct => ({
  id,
  name: id,
  description: null,
  features: [],
  categoryId: "c",
  categorySlug: "c",
  teamId,
  teamName: teamId,
  seasonLabel: null,
  decade,
  brandName: null,
  kitType: "home",
  sizeChartId: null,
  price: 1,
  compareAtPrice: null,
  minPrice: 1,
  isNew: false,
  isFeatured: false,
  totalStock: 1,
  publishedAtMs: 0,
  soldUnits: 0,
  sizes: [],
  images: [],
  seoTitle: null,
  seoDescription: null,
});

describe("catalogHref", () => {
  it("ida y vuelta: lo que se escribe en la URL se lee igual", () => {
    const filters = parseFilters({
      q: "boca",
      epoca: ["1980", "1990"],
      talle: "m",
      desde: "1000",
      stock: "1",
      orden: "mayor-precio",
      pagina: "3",
    });
    const href = catalogHref(filters);
    const params = Object.fromEntries(new URL(href, "http://x").searchParams);
    expect(parseFilters({ ...params, epoca: ["1980", "1990"] })).toEqual(filters);
  });
  it("sin filtros es la URL limpia", () => expect(catalogHref(parseFilters({}))).toBe("/catalogo"));
  it("cambiar un filtro vuelve a la página 1 cuando se pide", () =>
    expect(catalogHref(parseFilters({ pagina: "4" }), { page: 1, decades: [1980] })).toBe(
      "/catalogo?epoca=1980",
    ));
});

describe("relatedProducts", () => {
  const all = [
    p("a", "boca", 1980),
    p("b", "boca", 1990),
    p("c", "river", 1980),
    p("d", "river", 2000),
  ];
  it("primero el mismo equipo, después la misma época, sin el propio", () =>
    expect(relatedProducts(all, all[0]!).map((x) => x.id)).toEqual(["b", "c"]));
  it("respeta el límite", () => expect(relatedProducts(all, all[0]!, 1)).toHaveLength(1));
});
