import Link from "next/link";

import { Button, buttonClasses } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/field";
import { KIT_LABELS } from "@/features/catalog/products/labels";

import type { Facets, CatalogFilters } from "../filters";
import { decadeLabel } from "../format";
import type { StoreCategory } from "../types";

type Props = {
  id: string;
  filters: CatalogFilters;
  facets: Facets;
  categories: StoreCategory[];
};

const legend = "mb-2 text-sm font-bold";
const option = "flex min-h-11 items-center gap-3 text-admin-body";
const box = "size-5 accent-[var(--action)]";

function Check({
  name,
  value,
  label,
  count,
  checked,
}: {
  name: string;
  value: string;
  label: string;
  count?: number;
  checked: boolean;
}) {
  return (
    <label className={option}>
      <input type="checkbox" name={name} value={value} defaultChecked={checked} className={box} />
      <span className="flex-1">{label}</span>
      {count !== undefined ? <span className="num-tab text-sm text-muted">{count}</span> : null}
    </label>
  );
}

/** Los filtros son un formulario GET: funcionan sin JavaScript y dejan todo en la URL. */
export function FiltersForm({ id, filters, facets, categories }: Props) {
  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const visibleCategories = facets.categories.filter((c) => catName.has(c.id));
  return (
    <form action="/catalogo" method="get" id={id} className="grid gap-6">
      {filters.q ? <input type="hidden" name="q" value={filters.q} /> : null}
      {filters.sort !== "nuevas" ? <input type="hidden" name="orden" value={filters.sort} /> : null}

      {facets.decades.length > 0 && (
        <fieldset>
          <legend className={legend}>Época</legend>
          {facets.decades.map((d) => (
            <Check
              key={d.value}
              name="epoca"
              value={String(d.value)}
              label={decadeLabel(d.value)}
              count={d.count}
              checked={filters.decades.includes(d.value)}
            />
          ))}
        </fieldset>
      )}
      {visibleCategories.length > 0 && (
        <fieldset>
          <legend className={legend}>Categoría</legend>
          {visibleCategories.map((c) => (
            <Check
              key={c.id}
              name="categoria"
              value={c.id}
              label={catName.get(c.id)!}
              count={c.count}
              checked={filters.categories.includes(c.id)}
            />
          ))}
        </fieldset>
      )}
      {facets.sizes.length > 0 && (
        <fieldset>
          <legend className={legend}>Talle</legend>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((s) => (
              <label key={s.id} className="relative">
                <input
                  type="checkbox"
                  name="talle"
                  value={s.id}
                  defaultChecked={filters.sizes.includes(s.id)}
                  className="peer sr-only"
                />
                <span className="display grid h-11 min-w-12 place-items-center rounded-chapa border-2 border-ink bg-tag px-3 normal-case peer-checked:bg-selected peer-checked:text-cream-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                  {s.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {facets.teams.length > 0 && (
        <fieldset>
          <legend className={legend}>Equipo</legend>
          {facets.teams.map((t) => (
            <Check
              key={t.id}
              name="equipo"
              value={t.id}
              label={t.name}
              count={t.count}
              checked={filters.teams.includes(t.id)}
            />
          ))}
        </fieldset>
      )}
      {facets.kits.length > 0 && (
        <fieldset>
          <legend className={legend}>Tipo</legend>
          {facets.kits.map((k) => (
            <Check
              key={k.value}
              name="tipo"
              value={k.value}
              label={KIT_LABELS[k.value] ?? k.value}
              count={k.count}
              checked={filters.kits.includes(k.value)}
            />
          ))}
        </fieldset>
      )}
      <fieldset>
        <legend className={legend}>Precio</legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">
            Desde
            <input
              name="desde"
              inputMode="numeric"
              placeholder="$ 0"
              defaultValue={filters.min ?? ""}
              className={`${controlClasses()} num-tab`}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Hasta
            <input
              name="hasta"
              inputMode="numeric"
              placeholder={facets.maxPrice ? `$ ${facets.maxPrice}` : ""}
              defaultValue={filters.max ?? ""}
              className={`${controlClasses()} num-tab`}
            />
          </label>
        </div>
      </fieldset>
      <Check name="stock" value="1" label="Solo con stock" checked={filters.inStock} />

      <div className="flex gap-3">
        <Button type="submit" size="panel" className="flex-1">
          Aplicar
        </Button>
        <Link href="/catalogo" className={buttonClasses({ variant: "secundario", size: "panel" })}>
          Limpiar
        </Link>
      </div>
    </form>
  );
}
