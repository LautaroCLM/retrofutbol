/**
 * Orden del depósito: cómo se ordena, agrupa y exporta la grilla de stock del panel.
 * Funciones puras: la página les pasa las filas ya leídas de Firestore.
 */

export type StockVariant = {
  id: string;
  /** Columna de la grilla: talle y, si tiene, la opción («M · Manga larga»). */
  label: string;
  /** Orden del talle en la tienda (S antes que M), para ordenar las columnas. */
  sizeOrder: number;
  stock: number;
};

export type StockRow = {
  productId: string;
  name: string;
  status: string;
  threshold: number;
  teamName: string | null;
  seasonLabel: string | null;
  decade: number | null;
  categoryName: string | null;
  /** Dónde está guardada en el depósito («Estante A · Caja 3»). */
  location: string | null;
  variants: StockVariant[];
};

export const STOCK_SORTS = {
  nombre: "Nombre",
  equipo: "Equipo",
  epoca: "Época",
  categoria: "Categoría",
  ubicacion: "Ubicación",
  menos: "Menos stock",
  mas: "Más stock",
} as const;

export type StockSort = keyof typeof STOCK_SORTS;

export function parseStockSort(value: string | undefined): StockSort {
  return value && value in STOCK_SORTS ? (value as StockSort) : "nombre";
}

export const LOCATION_MAX = 60;

/** Texto de ubicación limpio, o null si quedó vacío. */
export function normalizeLocation(value: string): string | null {
  const clean = value.replace(/\s+/g, " ").trim().slice(0, LOCATION_MAX).trim();
  return clean || null;
}

export function rowTotal(row: StockRow): number {
  return row.variants.reduce((n, v) => n + Math.max(0, v.stock), 0);
}

const byName = (a: StockRow, b: StockRow) => a.name.localeCompare(b.name, "es");

/** Compara textos con los vacíos al final. */
function byText(a: string | null, b: string | null) {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a.localeCompare(b, "es", { numeric: true });
}

export function sortStockRows(rows: StockRow[], sort: StockSort): StockRow[] {
  const copy = [...rows];
  switch (sort) {
    case "menos":
      return copy.sort((a, b) => rowTotal(a) - rowTotal(b) || byName(a, b));
    case "mas":
      return copy.sort((a, b) => rowTotal(b) - rowTotal(a) || byName(a, b));
    case "nombre":
      return copy.sort(byName);
    default: {
      const key = GROUP_KEY[sort];
      return copy.sort((a, b) => key.compare(a, b) || byName(a, b));
    }
  }
}

type GroupKey = { label: (r: StockRow) => string; compare: (a: StockRow, b: StockRow) => number };

const GROUP_KEY: Record<"equipo" | "epoca" | "categoria" | "ubicacion", GroupKey> = {
  equipo: {
    label: (r) => r.teamName ?? "Sin equipo",
    compare: (a, b) => byText(a.teamName, b.teamName),
  },
  epoca: {
    label: (r) => (r.decade === null ? "Sin época" : `Años ${String(r.decade).slice(2)}`),
    compare: (a, b) =>
      a.decade === b.decade
        ? 0
        : a.decade === null
          ? 1
          : b.decade === null
            ? -1
            : a.decade - b.decade,
  },
  categoria: {
    label: (r) => r.categoryName ?? "Sin categoría",
    compare: (a, b) => byText(a.categoryName, b.categoryName),
  },
  ubicacion: {
    label: (r) => r.location ?? "Sin ubicación",
    compare: (a, b) => byText(a.location, b.location),
  },
};

export type StockGroup = { label: string | null; rows: StockRow[] };

/**
 * Ordena y, si el orden es por equipo, época, categoría o ubicación, separa en grupos con título.
 * Los otros órdenes devuelven un solo grupo sin título.
 */
export function organizeStock(rows: StockRow[], sort: StockSort): StockGroup[] {
  const sorted = sortStockRows(rows, sort);
  if (sort === "nombre" || sort === "menos" || sort === "mas")
    return [{ label: null, rows: sorted }];
  const key = GROUP_KEY[sort];
  const groups: StockGroup[] = [];
  for (const row of sorted) {
    const label = key.label(row);
    const last = groups.at(-1);
    if (last?.label === label) last.rows.push(row);
    else groups.push({ label, rows: [row] });
  }
  return groups;
}

/** Columnas de talle presentes en las filas, en el orden de la tienda. */
export function sizeColumns(rows: StockRow[]): string[] {
  const order = new Map<string, number>();
  for (const r of rows)
    for (const v of r.variants)
      order.set(v.label, Math.min(order.get(v.label) ?? Infinity, v.sizeOrder));
  return [...order.entries()]
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0], "es", { numeric: true }))
    .map(([label]) => label);
}

/** Stock de una fila en una columna, o null si la camiseta no tiene ese talle. */
export function stockIn(row: StockRow, column: string): number | null {
  const matches = row.variants.filter((v) => v.label === column);
  return matches.length ? matches.reduce((n, v) => n + Math.max(0, v.stock), 0) : null;
}

function csvCell(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  // Evita que Excel tome como fórmula un texto que empieza con = + - @.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * Planilla para Excel en español: separador «;» (la coma es el decimal) y una fila por camiseta.
 * El BOM lo agrega quien descarga, para que Excel lea bien las tildes.
 */
export function stockCsv(groups: StockGroup[], columns: string[]): string {
  const header = ["Camiseta", "Equipo", "Temporada", "Categoría", "Ubicación", ...columns, "Total"];
  const lines = [header.map(csvCell).join(";")];
  for (const g of groups)
    for (const r of g.rows)
      lines.push(
        [
          r.name,
          r.teamName,
          r.seasonLabel,
          r.categoryName,
          r.location,
          ...columns.map((c) => stockIn(r, c)),
          rowTotal(r),
        ]
          .map(csvCell)
          .join(";"),
      );
  return lines.join("\r\n");
}
