import type { CSSProperties } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { buttonClasses } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { LockerDoor } from "@/components/ui/locker-door";

import {
  activeFilterCount,
  applyFilters,
  buildFacets,
  PAGE_SIZE,
  type CatalogFilters,
} from "../filters";
import { decadeLabel, decadeTitle } from "../format";
import { getActiveCategories, getPublishedProducts } from "../queries";
import { catalogHref } from "../query-string";
import { FiltersForm } from "./filters-form";
import { CARDS_IN_CASCADE, ProductCard } from "./product-card";
import { SortSelect } from "./sort-select";

const SORT_LABELS = {
  nuevas: "Más nuevas",
  "mas-vendidas": "Más vendidas",
  "menor-precio": "Menor precio",
  "mayor-precio": "Mayor precio",
  antiguas: "Más antiguas",
} as const;

export async function CatalogView({
  filters,
  focusSearch = false,
}: {
  filters: CatalogFilters;
  /** Desde el botón Buscar: el cursor arranca en el buscador. */
  focusSearch?: boolean;
}) {
  // Los datos se leen al pedir la página, nunca al compilar: el build no depende de Firebase.
  await connection();
  const [all, categories] = await Promise.all([getPublishedProducts(), getActiveCategories()]);
  const facets = buildFacets(all);
  const results = applyFilters(all, filters);
  const shown = results.slice(0, filters.page * PAGE_SIZE);
  const onlyDecade = filters.decades.length === 1 ? filters.decades[0]! : null;
  const title = filters.q
    ? `Resultados para «${filters.q}»`
    : onlyDecade !== null
      ? decadeTitle(onlyDecade)
      : "Catálogo";
  const count = activeFilterCount(filters);

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8">
      <ol aria-label="Estás en" className="flex gap-2 py-3 text-sm text-muted">
        <li>
          <Link href="/">Inicio</Link>
        </li>
        <li aria-current="page" className="before:mr-2 before:content-['/']">
          Catálogo
        </li>
      </ol>

      <div className="entrada flex flex-wrap items-baseline justify-between gap-x-6">
        <h1 className="display text-display-lg">{title}</h1>
        <p className="num-tab text-muted" role="status">
          {results.length === 1 ? "1 camiseta" : `${results.length} camisetas`}
        </p>
      </div>

      <form
        action="/catalogo"
        method="get"
        role="search"
        className="entrada mt-4 flex gap-2"
        style={{ "--orden": 1 } as CSSProperties}
      >
        <label className="flex-1">
          <span className="sr-only">Buscar camisetas</span>
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            autoFocus={focusSearch}
            placeholder="Buscá un equipo, una época o una camiseta"
            className={controlClasses()}
          />
        </label>
        <button type="submit" className={buttonClasses({ variant: "secundario" })}>
          <Icon name="buscar" size="sm" />
          Buscar
        </button>
      </form>

      {facets.decades.length > 0 && (
        <nav
          id="epocas"
          aria-label="Época"
          className="entrada mt-6 flex flex-wrap gap-2"
          style={{ "--orden": 2 } as CSSProperties}
        >
          <LockerDoor
            href={catalogHref(filters, { decades: [], page: 1 })}
            decade="Todas"
            current={filters.decades.length === 0}
          />
          {facets.decades.slice(0, 4).map((d) => (
            <LockerDoor
              key={d.value}
              href={catalogHref(filters, { decades: [d.value], page: 1 })}
              decade={decadeLabel(d.value)}
              current={onlyDecade === d.value}
            />
          ))}
        </nav>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 border-y border-border-subtle py-3 lg:hidden">
        <details className="relative">
          <summary
            className={`${buttonClasses({ variant: "secundario" })} cursor-pointer list-none`}
          >
            <Icon name="filtro" size="sm" />
            Filtrar{count ? ` (${count})` : ""}
          </summary>
          <div className="absolute left-0 z-[var(--z-sticky)] mt-2 max-h-[70dvh] w-[min(92vw,22rem)] overflow-y-auto rounded-chapa border border-border-subtle bg-tag p-4 shadow-lg">
            <FiltersForm
              id="filtros-movil"
              filters={filters}
              facets={facets}
              categories={categories}
            />
          </div>
        </details>
        <SortSelect
          current={filters.sort}
          options={Object.entries(SORT_LABELS).map(([value, label]) => ({
            value,
            label,
            href: catalogHref(filters, { sort: value as CatalogFilters["sort"], page: 1 }),
          }))}
        />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside aria-label="Filtros" className="hidden lg:block">
          <div className="sticky top-20">
            <FiltersForm
              id="filtros-escritorio"
              filters={filters}
              facets={facets}
              categories={categories}
            />
          </div>
        </aside>

        <section aria-label="Resultados">
          <div className="mb-4 hidden justify-end lg:flex">
            <SortSelect
              current={filters.sort}
              options={Object.entries(SORT_LABELS).map(([value, label]) => ({
                value,
                label,
                href: catalogHref(filters, { sort: value as CatalogFilters["sort"], page: 1 }),
              }))}
            />
          </div>
          {shown.length === 0 ? (
            <div className="grid gap-3 py-10">
              <h2 className="display text-display-sm">No encontramos camisetas así</h2>
              <p className="text-muted">Probá quitar algún filtro o buscar con otras palabras.</p>
              <Link
                href="/catalogo"
                className={`${buttonClasses({ variant: "secundario" })} justify-self-start`}
              >
                Ver todo el catálogo
              </Link>
            </div>
          ) : (
            <>
              {/* La clave cambia con cada filtro (no con «Ver más»): la grilla se arma de nuevo y las
                  camisetas vuelven a entrar en cascada. */}
              <ul
                key={catalogHref(filters, { page: 1 })}
                className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-6"
              >
                {shown.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    priority={i < 2}
                    orden={i < CARDS_IN_CASCADE ? i : undefined}
                  />
                ))}
              </ul>
              <div className="mt-10 grid justify-items-center gap-3">
                <p className="num-tab">
                  Mostrando {shown.length} de {results.length}
                </p>
                {shown.length < results.length ? (
                  <Link
                    href={catalogHref(filters, { page: filters.page + 1 })}
                    scroll={false}
                    className={buttonClasses({ variant: "secundario" })}
                  >
                    Ver más camisetas
                  </Link>
                ) : null}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
