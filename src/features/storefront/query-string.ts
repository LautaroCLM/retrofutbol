import type { CatalogFilters } from "./filters";

/** Arma la URL del catálogo con los filtros activos; `override` cambia algunos (ej. la página). */
export function catalogHref(f: CatalogFilters, override: Partial<CatalogFilters> = {}) {
  const x = { ...f, ...override };
  const p = new URLSearchParams();
  if (x.q) p.set("q", x.q);
  x.decades.forEach((v) => p.append("epoca", String(v)));
  x.categories.forEach((v) => p.append("categoria", v));
  x.teams.forEach((v) => p.append("equipo", v));
  x.sizes.forEach((v) => p.append("talle", v));
  x.kits.forEach((v) => p.append("tipo", v));
  if (x.min !== null) p.set("desde", String(x.min));
  if (x.max !== null) p.set("hasta", String(x.max));
  if (x.inStock) p.set("stock", "1");
  if (x.sort !== "nuevas") p.set("orden", x.sort);
  if (x.page > 1) p.set("pagina", String(x.page));
  const qs = p.toString();
  return qs ? `/catalogo?${qs}` : "/catalogo";
}
