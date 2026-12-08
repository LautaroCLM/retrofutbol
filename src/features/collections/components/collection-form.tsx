"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { normalize } from "@/features/storefront/filters";

import { saveCollection, type CollectionState } from "../actions";
import type { Collection } from "../repository";

type ProductOption = { id: string; name: string; detail: string; published: boolean };

type Props = { collection: Collection | null; products: ProductOption[] };

/** Alta y edición de una colección: datos y camisetas, con buscador para elegirlas rápido. */
export function CollectionForm({ collection, products }: Props) {
  const [state, action, pending] = useActionState(
    saveCollection.bind(null, collection?.id ?? null),
    {
      error: null,
    } satisfies CollectionState,
  );
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set(collection?.productIds ?? []));
  const needle = normalize(query.trim());

  function toggle(id: string, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <form action={action} className="grid max-w-xl gap-4" noValidate>
      {state.error ? (
        <p role="alert" className="font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      <Field label="Nombre" hint="Ej.: México 86, Los 90 en Argentina.">
        {(p) => (
          <input
            {...p}
            name="name"
            defaultValue={collection?.name}
            maxLength={60}
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <Field
        label="Texto corto"
        optional
        hint="Aparece arriba de las camisetas. Hasta 280 caracteres."
      >
        {(p) => (
          <textarea
            {...p}
            name="description"
            rows={3}
            maxLength={280}
            defaultValue={collection?.description ?? ""}
            className={`${controlClasses("panel")} h-auto py-2`}
          />
        )}
      </Field>
      <div className="flex flex-wrap items-end gap-6">
        <Field label="Orden" hint="Las de número más bajo van primero.">
          {(p) => (
            <input
              {...p}
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              inputMode="numeric"
              defaultValue={collection?.sortOrder ?? 0}
              className={`${controlClasses("panel")} w-28`}
            />
          )}
        </Field>
        <label className="flex h-[var(--field-height-admin)] items-center gap-2 font-semibold">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={collection?.isActive ?? true}
            className="size-5"
          />
          Visible en la tienda
        </label>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-1 font-bold">
          Camisetas <span className="font-normal text-muted">({selected.size} elegidas)</span>
        </legend>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, equipo o año"
          aria-label="Buscar camisetas"
          className={controlClasses("panel")}
        />
        <ul className="max-h-96 divide-y divide-border overflow-y-auto rounded-chapa border border-border">
          {products.map((p) => {
            const match = !needle || normalize(`${p.name} ${p.detail}`).includes(needle);
            return (
              // Las que no coinciden se ocultan pero se siguen enviando si están elegidas.
              <li key={p.id} hidden={!match}>
                <label className="flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2">
                  <input
                    type="checkbox"
                    name="productIds"
                    value={p.id}
                    checked={selected.has(p.id)}
                    onChange={(e) => toggle(p.id, e.target.checked)}
                    className="size-5 shrink-0"
                  />
                  <span className="grid">
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-admin-small text-muted">
                      {[p.detail, p.published ? null : "No publicada: no se ve en la tienda"]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <Button type="submit" size="panel" disabled={pending} className="justify-self-start">
        {pending ? "Guardando…" : "Guardar colección"}
      </Button>
    </form>
  );
}
