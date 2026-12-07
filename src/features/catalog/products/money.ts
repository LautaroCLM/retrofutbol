/**
 * Lee un importe como se escribe en Argentina: "45000", "45.000", "45.000,50", "$ 1.234,5".
 * Devuelve null si no es un importe interpretable.
 */
export function parseMoney(text: string): number | null {
  const clean = text.replace(/[\s$]/g, "");
  if (!clean) return null;
  let normalized: string;
  if (clean.includes(",")) normalized = clean.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(clean)) normalized = clean.replace(/\./g, "");
  else normalized = clean;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Number(normalized);
}
