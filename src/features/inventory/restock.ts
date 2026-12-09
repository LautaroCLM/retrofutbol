/**
 * Reposición y valor del stock: qué conviene volver a pedir y cuánta plata hay en el depósito.
 * Reglas puras, sin Firebase: la página les pasa los datos ya leídos.
 */

/** Ventana de ventas que se mira para sugerir cuánto pedir (unos dos meses de venta). */
export const SALES_WINDOW_DAYS = 60;

export type RestockVariant = {
  productId: string;
  productName: string;
  /** Publicada en la tienda: los borradores no entran en la lista de reposición. */
  published: boolean;
  variantId: string;
  label: string;
  sizeOrder: number;
  stock: number;
  threshold: number;
  /** Precio de venta de este talle. */
  price: number;
  /** Costo de compra por unidad, si está cargado. */
  cost: number | null;
  /** Unidades vendidas en los últimos SALES_WINDOW_DAYS días. */
  sold: number;
  /** Personas esperando el aviso de que vuelva este talle. */
  waiting: number;
};

export type RestockReason = "agotado" | "bajo" | "se-vende" | "esperan";

export type RestockLine = RestockVariant & {
  suggested: number;
  reasons: RestockReason[];
  /** Costo estimado de lo sugerido, o null si no hay costo cargado. */
  suggestedCost: number | null;
};

/**
 * Cuánto pedir de un talle: lo suficiente para cubrir lo que se vendió en la ventana, sin quedar
 * en el mínimo y alcanzando para todos los que esperan aviso.
 */
export function suggestQuantity(v: RestockVariant): number {
  const target = Math.max(v.threshold + 1, v.sold, v.waiting);
  return Math.max(0, target - Math.max(0, v.stock));
}

export function reasonsFor(v: RestockVariant): RestockReason[] {
  const reasons: RestockReason[] = [];
  if (v.stock <= 0) reasons.push("agotado");
  else if (v.stock <= v.threshold) reasons.push("bajo");
  if (v.sold > v.stock) reasons.push("se-vende");
  if (v.waiting > 0) reasons.push("esperan");
  return reasons;
}

/**
 * Lista de reposición: solo talles publicados que necesitan algo, primero los agotados, después
 * los que tienen gente esperando y por último los que más hace falta pedir.
 */
export function restockList(variants: RestockVariant[]): RestockLine[] {
  return variants
    .filter((v) => v.published)
    .map((v) => {
      const suggested = suggestQuantity(v);
      return {
        ...v,
        suggested,
        reasons: reasonsFor(v),
        suggestedCost: v.cost === null ? null : v.cost * suggested,
      };
    })
    .filter((l) => l.suggested > 0 && l.reasons.length > 0)
    .sort(
      (a, b) =>
        Number(b.stock <= 0) - Number(a.stock <= 0) ||
        b.waiting - a.waiting ||
        b.suggested - a.suggested ||
        a.productName.localeCompare(b.productName, "es") ||
        a.sizeOrder - b.sizeOrder,
    );
}

export type StockValue = {
  units: number;
  /** Lo que costó lo que hay en el depósito (solo camisetas con costo cargado). */
  atCost: number;
  /** Lo que se cobraría vendiendo todo a precio de lista. */
  atPrice: number;
  /** Ganancia si se vende todo lo que tiene costo cargado. */
  margin: number;
  /** Unidades de camisetas sin costo: no entran en el valor al costo ni en la ganancia. */
  unitsWithoutCost: number;
  productsWithoutCost: number;
};

export function stockValue(variants: RestockVariant[]): StockValue {
  const value: StockValue = {
    units: 0,
    atCost: 0,
    atPrice: 0,
    margin: 0,
    unitsWithoutCost: 0,
    productsWithoutCost: 0,
  };
  const withoutCost = new Set<string>();
  for (const v of variants) {
    const units = Math.max(0, v.stock);
    value.units += units;
    value.atPrice += units * v.price;
    if (v.cost === null) {
      value.unitsWithoutCost += units;
      withoutCost.add(v.productId);
    } else {
      value.atCost += units * v.cost;
      value.margin += units * (v.price - v.cost);
    }
  }
  value.productsWithoutCost = withoutCost.size;
  return value;
}

export const REASON_LABELS: Record<RestockReason, string> = {
  agotado: "Agotado",
  bajo: "Bajo el mínimo",
  "se-vende": "Se vende más de lo que hay",
  esperan: "Esperan aviso",
};

function csvCell(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Lista de compra para Excel en español («;» como separador). */
export function restockCsv(lines: RestockLine[]): string {
  const header = [
    "Camiseta",
    "Talle",
    "Stock",
    "Mínimo",
    `Vendidas (${SALES_WINDOW_DAYS} días)`,
    "Esperan aviso",
    "Pedir",
    "Costo unitario",
    "Costo estimado",
    "Motivo",
  ];
  const rows = lines.map((l) =>
    [
      l.productName,
      l.label,
      l.stock,
      l.threshold,
      l.sold,
      l.waiting,
      l.suggested,
      l.cost,
      l.suggestedCost,
      l.reasons.map((r) => REASON_LABELS[r]).join(", "),
    ]
      .map(csvCell)
      .join(";"),
  );
  return [header.map(csvCell).join(";"), ...rows].join("\r\n");
}
