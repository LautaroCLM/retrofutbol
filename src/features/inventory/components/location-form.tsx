"use client";

import { useActionState } from "react";

import { cx } from "@/lib/cx";

import { saveStockLocation, type LocationFormState } from "../actions";
import { LOCATION_MAX } from "../organize";

/** Ubicación editable en la misma fila: se escribe y se guarda con Enter o con el botón. */
export function LocationForm({
  productId,
  name,
  location,
}: {
  productId: string;
  name: string;
  location: string | null;
}) {
  const [state, action, pending] = useActionState(saveStockLocation.bind(null, productId), {
    error: null,
    saved: null,
  } satisfies LocationFormState);
  return (
    <>
      {/* En papel se imprime el texto, no el campo. */}
      <span className="hidden print:inline">{location ?? ""}</span>
      <form action={action} className="flex items-center gap-1 print:hidden">
        <input
          name="location"
          defaultValue={location ?? ""}
          maxLength={LOCATION_MAX}
          placeholder="Ej.: Estante A · Caja 3"
          aria-label={`Ubicación de ${name}`}
          aria-invalid={state.error ? true : undefined}
          className={cx(
            "h-9 w-40 min-w-0 rounded-chapa border border-border-control bg-tag px-2 text-admin-small",
            "placeholder:text-ink-500 focus-visible:border-2 focus-visible:border-ink",
          )}
        />
        <button
          type="submit"
          disabled={pending}
          className="h-9 shrink-0 rounded-chapa bg-cream-200 px-2 text-admin-small font-semibold disabled:opacity-60"
        >
          {pending ? "…" : "Guardar"}
        </button>
        <span role="status" className="sr-only">
          {state.saved !== null ? "Ubicación guardada." : ""}
        </span>
        {state.saved !== null && !pending ? (
          <span aria-hidden="true" className="text-admin-small font-semibold text-success">
            ✓
          </span>
        ) : null}
      </form>
      {state.error ? (
        <p role="alert" className="mt-1 text-admin-small font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
    </>
  );
}
