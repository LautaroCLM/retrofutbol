"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";

import { saveProduct } from "../actions";
import { KIT_LABELS, STATUS_LABELS } from "../labels";
import type { ProductFormState } from "../types";

type Option = { value: string; label: string };

type Props = {
  initial: Record<string, string>;
  editingId?: string;
  categories: Option[];
  teams: Option[];
  seasons: Option[];
  brands: Option[];
  sizes: Option[];
  sizeCharts: Option[];
  /** Stock actual por talle ya creado: se muestra, no se edita acá. */
  stockBySize: Record<string, number>;
};

const section = "grid gap-4 border-t border-border pt-6";

export function ProductForm({ initial, editingId, ...lists }: Props) {
  const [state, action, pending] = useActionState(saveProduct, {
    error: null,
    fieldErrors: {},
    values: {},
  } satisfies ProductFormState);
  const sent = Object.keys(state.values).length > 0;
  const val = (name: string) => (sent ? (state.values[name] ?? "") : (initial[name] ?? ""));
  const err = state.fieldErrors;

  const select = (p: object, name: string, options: Option[], blank?: string) => (
    <select {...p} name={name} defaultValue={val(name)} className={controlClasses("panel")}>
      {blank !== undefined ? <option value="">{blank}</option> : null}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
  const input = (p: object, name: string, extra: object = {}) => (
    <input
      {...p}
      name={name}
      defaultValue={val(name)}
      className={controlClasses("panel")}
      {...extra}
    />
  );
  const check = (name: string, label: string) => (
    <label className="flex min-h-11 items-center gap-3 text-admin-body font-semibold">
      <input
        type="checkbox"
        name={name}
        defaultChecked={val(name) === "on"}
        className="size-5 accent-[var(--action)]"
      />
      {label}
    </label>
  );

  return (
    <form action={action} className="grid max-w-2xl gap-6" noValidate>
      {editingId ? <input type="hidden" name="id" value={editingId} /> : null}
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-chapa bg-danger-soft px-3 py-2 text-admin-body font-semibold text-danger"
        >
          <Icon name="alerta" size="sm" className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-4">
        <Field
          label="Nombre"
          error={err.name}
          hint="Ej.: Boca Juniors 1981 Titular. El link se arma con este nombre y no cambia después."
        >
          {(p) => input(p, "name")}
        </Field>
        <Field label="Descripción" optional error={err.description}>
          {(p) => (
            <textarea
              {...p}
              name="description"
              rows={4}
              defaultValue={val("description")}
              className={`${controlClasses("panel")} h-auto py-2`}
            />
          )}
        </Field>
        <Field label="Características" optional hint="Una por línea." error={err.features}>
          {(p) => (
            <textarea
              {...p}
              name="features"
              rows={3}
              defaultValue={val("features")}
              className={`${controlClasses("panel")} h-auto py-2`}
            />
          )}
        </Field>
      </div>

      <div className={section}>
        <Field label="Categoría" error={err.categoryId}>
          {(p) => select(p, "categoryId", lists.categories, "Elegí una")}
        </Field>
        <Field label="Equipo" optional error={err.teamId}>
          {(p) => select(p, "teamId", lists.teams, "Sin equipo")}
        </Field>
        <Field label="Temporada" optional error={err.seasonId}>
          {(p) => select(p, "seasonId", lists.seasons, "Sin temporada")}
        </Field>
        <Field label="Marca" optional error={err.brandId}>
          {(p) => select(p, "brandId", lists.brands, "Sin marca")}
        </Field>
        <Field label="Camiseta" error={err.kitType}>
          {(p) =>
            select(
              p,
              "kitType",
              Object.entries(KIT_LABELS).map(([value, label]) => ({ value, label })),
            )
          }
        </Field>
      </div>

      <div className={section}>
        <Field
          label="Guía de talles"
          optional
          hint="Las medidas del molde. Se cargan en Catálogo → Guías de talles."
          error={err.sizeChartId}
        >
          {(p) => select(p, "sizeChartId", lists.sizeCharts, "Sin guía")}
        </Field>
      </div>

      <div className={section}>
        <Field label="Precio (ARS)" error={err.price}>
          {(p) => input(p, "price", { inputMode: "decimal" })}
        </Field>
        <Field
          label="Precio anterior"
          optional
          error={err.compareAtPrice}
          hint="Si es mayor que el precio, se muestra como oferta."
        >
          {(p) => input(p, "compareAtPrice", { inputMode: "decimal" })}
        </Field>
      </div>

      <fieldset className={section}>
        <legend className="mb-1 text-admin-h2 font-bold">Talles y stock</legend>
        {err.sizes ? (
          <p role="alert" className="text-sm font-semibold text-danger">
            {err.sizes}
          </p>
        ) : null}
        {lists.sizes.length === 0 ? (
          <p className="text-muted">Primero cargá los talles en Catálogo → Talles.</p>
        ) : (
          <ul className="divide-y divide-border">
            {lists.sizes.map((size) => {
              const current = lists.stockBySize[size.value];
              return (
                <li key={size.value} className="flex min-h-14 items-center justify-between gap-3">
                  {check(`size-${size.value}`, size.label)}
                  {current !== undefined ? (
                    <span className="text-admin-body text-muted">Stock: {current}</span>
                  ) : (
                    <label className="flex items-center gap-2 text-admin-small text-muted">
                      Stock inicial
                      <input
                        name={`stock-${size.value}`}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        defaultValue={val(`stock-${size.value}`)}
                        className={`${controlClasses("panel")} w-20`}
                      />
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {editingId ? (
          <p className="text-[13px] text-muted">
            Para cambiar el stock de un talle usá «Ajustar stock» más abajo.
          </p>
        ) : null}
      </fieldset>

      <div className={section}>
        <Field label="Estado" error={err.status} hint="Solo los publicados se ven en la tienda.">
          {(p) =>
            select(
              p,
              "status",
              Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
            )
          }
        </Field>
        {check("isNew", "Marcar como nuevo")}
        {check("isFeatured", "Destacar en el inicio")}
      </div>

      <Button type="submit" size="panel" disabled={pending} className="justify-self-start">
        {pending ? "Guardando…" : editingId ? "Guardar cambios" : "Crear producto"}
      </Button>
    </form>
  );
}
