"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";

import { adjustStock } from "../actions";
import type { StockFormState } from "../types";

type Props = { productId: string; variants: { id: string; label: string; stock: number }[] };

export function StockForm({ productId, variants }: Props) {
  const [state, action, pending] = useActionState(adjustStock.bind(null, productId), {
    error: null,
    done: false,
  } satisfies StockFormState);

  if (variants.length === 0)
    return <p className="text-muted">Este producto todavía no tiene talles.</p>;
  return (
    <form action={action} className="grid max-w-md gap-4" noValidate>
      <Field label="Talle">
        {(p) => (
          <select {...p} name="variantId" className={controlClasses("panel")}>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} (stock {v.stock})
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Cantidad" hint="Positivo repone; negativo descuenta (ej. -2).">
        {(p) => (
          <input
            {...p}
            name="quantity"
            type="number"
            step={1}
            required
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <Field label="Nota" optional hint="Obligatoria si descontás.">
        {(p) => <input {...p} name="note" className={controlClasses("panel")} />}
      </Field>
      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      {state.done ? (
        <p role="status" className="text-sm font-semibold text-success">
          Stock actualizado.
        </p>
      ) : null}
      <Button
        type="submit"
        size="panel"
        variant="secundario"
        disabled={pending}
        className="justify-self-start"
      >
        {pending ? "Guardando…" : "Ajustar stock"}
      </Button>
    </form>
  );
}
