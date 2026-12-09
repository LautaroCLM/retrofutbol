/**
 * Conteo físico del depósito: se carga lo que hay de verdad en cada talle y se corrigen las
 * diferencias juntas. Reglas puras, sin Firebase.
 */

export type CountLine = {
  productId: string;
  variantId: string;
  /** Stock que mostraba el sistema cuando se contó. */
  expected: number;
  /** Lo que se contó en el depósito. */
  counted: number;
};

export const COUNT_MAX = 9_999;
export const COUNT_MAX_LINES = 2_000;
export const COUNT_NOTE = "Conteo físico";

const ID = /^[a-z0-9_-]{1,130}$/i;

/** Texto de una casilla: número entero entre 0 y 9.999, o null si está vacía o no es válida. */
export function parseCount(value: string): number | null {
  const text = value.trim();
  if (!/^\d{1,4}$/.test(text)) return null;
  const n = Number(text);
  return n <= COUNT_MAX ? n : null;
}

export function delta(line: CountLine): number {
  return line.counted - line.expected;
}

/** Solo las líneas que cambian algo. */
export function differences(lines: CountLine[]): CountLine[] {
  return lines.filter((l) => delta(l) !== 0);
}

export type CountSummary = {
  counted: number;
  matching: number;
  missing: number;
  surplus: number;
};

/** Cuántos talles se contaron, cuántos coinciden y cuántas unidades faltan o sobran. */
export function summarize(lines: CountLine[]): CountSummary {
  let missing = 0;
  let surplus = 0;
  let matching = 0;
  for (const l of lines) {
    const d = delta(l);
    if (d < 0) missing -= d;
    else if (d > 0) surplus += d;
    else matching += 1;
  }
  return { counted: lines.length, matching, missing, surplus };
}

/**
 * Lee las líneas que manda el formulario de confirmación: un campo `linea` por talle con
 * «producto|talle|esperado|contado». Descarta lo que no tenga forma válida.
 */
export function parseCountForm(form: FormData): CountLine[] {
  const seen = new Set<string>();
  const lines: CountLine[] = [];
  for (const raw of form.getAll("linea").slice(0, COUNT_MAX_LINES)) {
    const [productId = "", variantId = "", e = "", c = ""] = String(raw).split("|");
    const expected = parseCount(e);
    const counted = parseCount(c);
    const key = `${productId}|${variantId}`;
    if (!ID.test(productId) || !ID.test(variantId) || expected === null || counted === null)
      continue;
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push({ productId, variantId, expected, counted });
  }
  return lines;
}

export function encodeLine(line: CountLine): string {
  return [line.productId, line.variantId, line.expected, line.counted].join("|");
}
