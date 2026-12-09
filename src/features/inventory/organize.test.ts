import { describe, expect, it } from "vitest";

import {
  normalizeLocation,
  organizeStock,
  parseStockSort,
  rowTotal,
  sizeColumns,
  stockCsv,
  stockIn,
  type StockRow,
} from "./organize";

function row(over: Partial<StockRow> & { name: string }): StockRow {
  return {
    productId: over.name.toLowerCase(),
    status: "published",
    threshold: 2,
    teamName: null,
    seasonLabel: null,
    decade: null,
    categoryName: null,
    location: null,
    variants: [],
    ...over,
  };
}

const v = (label: string, sizeOrder: number, stock: number) => ({
  id: `${label}-${sizeOrder}`,
  label,
  sizeOrder,
  stock,
});

const boca = row({
  name: "Boca 1981",
  teamName: "Boca",
  decade: 1980,
  location: "Estante B",
  variants: [v("M", 2, 3), v("S", 1, 0)],
});
const river = row({
  name: "River 1996",
  teamName: "River",
  decade: 1990,
  location: "Estante A",
  variants: [v("L", 3, 1)],
});
const suelta = row({ name: "Arsenal 1971", variants: [v("XL", 4, 5)] });

describe("organizar el stock", () => {
  it("lee el orden de la URL y cae en nombre si no lo conoce", () => {
    expect(parseStockSort("equipo")).toBe("equipo");
    expect(parseStockSort("cualquiera")).toBe("nombre");
    expect(parseStockSort(undefined)).toBe("nombre");
  });

  it("limpia la ubicación y deja null si queda vacía", () => {
    expect(normalizeLocation("  Estante   A ·  Caja 3 ")).toBe("Estante A · Caja 3");
    expect(normalizeLocation("   ")).toBeNull();
    expect(normalizeLocation("x".repeat(80))).toHaveLength(60);
  });

  it("agrupa por ubicación con las camisetas sin ubicación al final", () => {
    const groups = organizeStock([boca, suelta, river], "ubicacion");
    expect(groups.map((g) => g.label)).toEqual(["Estante A", "Estante B", "Sin ubicación"]);
  });

  it("agrupa por época en orden cronológico", () => {
    const groups = organizeStock([river, suelta, boca], "epoca");
    expect(groups.map((g) => g.label)).toEqual(["Años 80", "Años 90", "Sin época"]);
  });

  it("ordena por menos stock sin títulos de grupo", () => {
    const groups = organizeStock([suelta, boca, river], "menos");
    expect(groups).toHaveLength(1);
    const only = groups[0]!;
    expect(only.label).toBeNull();
    expect(only.rows.map((r) => r.name)).toEqual(["River 1996", "Boca 1981", "Arsenal 1971"]);
  });

  it("arma las columnas en el orden de los talles y suma por fila", () => {
    expect(sizeColumns([river, suelta, boca])).toEqual(["S", "M", "L", "XL"]);
    expect(stockIn(boca, "S")).toBe(0);
    expect(stockIn(boca, "XL")).toBeNull();
    expect(rowTotal(boca)).toBe(3);
  });

  it("exporta una planilla con «;» y protege los textos que parecen fórmulas", () => {
    const raro = row({
      name: "=SUMA(1)",
      location: 'Caja "chica"; fondo',
      variants: [v("S", 1, 2)],
    });
    const csv = stockCsv(organizeStock([raro], "nombre"), ["S"]);
    const [header, line] = csv.split("\r\n");
    expect(header).toBe("Camiseta;Equipo;Temporada;Categoría;Ubicación;S;Total");
    expect(line).toBe(`'=SUMA(1);;;;"Caja ""chica""; fondo";2;2`);
  });
});
