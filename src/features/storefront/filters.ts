import type { StoreProduct } from "./types";

export const SORTS = [
  "nuevas",
  "mas-vendidas",
  "menor-precio",
  "mayor-precio",
  "antiguas",
] as const;
export type Sort = (typeof SORTS)[number];

export const PAGE_SIZE = 12;

export type CatalogFilters = {
  q: string;
  decades: number[];
  categories: string[];
  teams: string[];
  sizes: string[];
  kits: string[];
  min: number | null;
  max: number | null;
  inStock: boolean;
  sort: Sort;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : [])
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);

const amount = (v: string | string[] | undefined) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n >= 0 && n <= 100_000_000 ? Math.floor(n) : null;
};

/** Lee los filtros de la URL. Todo lo inválido se ignora: la URL es entrada del público. */
export function parseFilters(params: Params): CatalogFilters {
  const sort = list(params.orden)[0];
  const page = Number(list(params.pagina)[0]);
  return {
    q: (list(params.q)[0] ?? "").slice(0, 80),
    decades: list(params.epoca)
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1880 && n <= 2100),
    categories: list(params.categoria),
    teams: list(params.equipo),
    sizes: list(params.talle),
    kits: list(params.tipo),
    min: amount(params.desde),
    max: amount(params.hasta),
    inStock: list(params.stock)[0] === "1",
    sort: (SORTS as readonly string[]).includes(sort ?? "") ? (sort as Sort) : "nuevas",
    page: Number.isInteger(page) && page > 0 && page < 1000 ? page : 1,
  };
}

/** Minúsculas y sin tildes: "velez" encuentra "Vélez". */
export function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function matchesQuery(product: StoreProduct, q: string) {
  const haystack = normalize(
    [
      product.name,
      product.teamName,
      product.seasonLabel,
      product.brandName,
      product.features.join(" "),
    ]
      .filter(Boolean)
      .join(" "),
  );
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function applyFilters(products: StoreProduct[], f: CatalogFilters): StoreProduct[] {
  const result = products.filter((p) => {
    if (f.q && !matchesQuery(p, f.q)) return false;
    if (f.decades.length && (p.decade === null || !f.decades.includes(p.decade))) return false;
    if (f.categories.length && !f.categories.includes(p.categoryId)) return false;
    if (f.teams.length && (!p.teamId || !f.teams.includes(p.teamId))) return false;
    if (f.kits.length && !f.kits.includes(p.kitType)) return false;
    if (f.sizes.length && !p.sizes.some((s) => s.stock > 0 && f.sizes.includes(s.sizeId)))
      return false;
    if (f.inStock && p.totalStock <= 0) return false;
    if (f.min !== null && p.minPrice < f.min) return false;
    if (f.max !== null && p.minPrice > f.max) return false;
    return true;
  });
  const by: Record<Sort, (a: StoreProduct, b: StoreProduct) => number> = {
    nuevas: (a, b) => b.publishedAtMs - a.publishedAtMs,
    antiguas: (a, b) => a.publishedAtMs - b.publishedAtMs,
    "mas-vendidas": (a, b) => b.soldUnits - a.soldUnits || b.publishedAtMs - a.publishedAtMs,
    "menor-precio": (a, b) => a.minPrice - b.minPrice,
    "mayor-precio": (a, b) => b.minPrice - a.minPrice,
  };
  return result.sort(by[f.sort]);
}

export type Facets = {
  decades: { value: number; count: number }[];
  teams: { id: string; name: string; count: number }[];
  kits: { value: string; count: number }[];
  categories: { id: string; count: number }[];
  sizes: { id: string; label: string; sortOrder: number }[];
  maxPrice: number;
};

/** Opciones de filtro con cuántas camisetas tiene cada una, calculadas sobre todo el catálogo. */
export function buildFacets(products: StoreProduct[]): Facets {
  const count = <K>(keys: (p: StoreProduct) => K[]) => {
    const map = new Map<K, number>();
    for (const p of products) for (const k of new Set(keys(p))) map.set(k, (map.get(k) ?? 0) + 1);
    return map;
  };
  const decades = count((p) => (p.decade === null ? [] : [p.decade]));
  const kits = count((p) => [p.kitType]);
  const categories = count((p) => [p.categoryId]);
  const teamNames = new Map<string, string>();
  for (const p of products) if (p.teamId && p.teamName) teamNames.set(p.teamId, p.teamName);
  const teams = count((p) => (p.teamId ? [p.teamId] : []));
  const sizes = new Map<string, { id: string; label: string; sortOrder: number }>();
  for (const p of products)
    for (const s of p.sizes)
      sizes.set(s.sizeId, { id: s.sizeId, label: s.label, sortOrder: s.sortOrder });

  return {
    decades: [...decades]
      .map(([value, n]) => ({ value, count: n }))
      .sort((a, b) => a.value - b.value),
    teams: [...teams]
      .map(([id, n]) => ({ id, name: teamNames.get(id) ?? id, count: n }))
      .sort((a, b) => a.name.localeCompare(b.name, "es")),
    kits: [...kits].map(([value, n]) => ({ value, count: n })),
    categories: [...categories].map(([id, n]) => ({ id, count: n })),
    sizes: [...sizes.values()].sort((a, b) => a.sortOrder - b.sortOrder),
    maxPrice: Math.max(0, ...products.map((p) => p.minPrice)),
  };
}

/** Cuántos filtros hay activos (sin contar orden ni página), para el botón "Filtrar (2)". */
export function activeFilterCount(f: CatalogFilters) {
  return (
    f.decades.length +
    f.categories.length +
    f.teams.length +
    f.sizes.length +
    f.kits.length +
    (f.min !== null ? 1 : 0) +
    (f.max !== null ? 1 : 0) +
    (f.inStock ? 1 : 0)
  );
}
