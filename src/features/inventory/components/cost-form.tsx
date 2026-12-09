"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { formatPrice } from "@/lib/format";

import { saveProductCost, type CostFormState } from "../actions";

/** Como se escribe en Argentina («15.000» o «15.000,50»): así lo lee parseMoney al guardar. */
const pesos = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

/** Costo de compra por unidad, con la ganancia por camiseta al precio actual. */
export function CostForm({
  productId,
  cost,
  price,
}: {
  productId: string;
  cost: number | null;
  price: number;
}) {
  const [state, action, pending] = useActionState(saveProductCost.bind(null, productId), {
    error: null,
    saved: false,
  } satisfies CostFormState);
  const margin = cost === null ? null : price - cost;
  return (
    <form action={action} className="grid max-w-md gap-4" noValidate>
      <Field
        label="Costo por unidad"
        optional
        hint="Lo que te cuesta cada camiseta. Solo lo ves en el panel; dejalo vacío para borrarlo."
      >
        {(p) => (
          <input
            {...p}
            name="cost"
            inputMode="decimal"
            defaultValue={cost === null ? "" : pesos.format(cost)}
            placeholder="Ej.: 15.000"
            aria-invalid={state.error ? true : undefined}
            className={controlClasses("panel")}
          />
        )}
      </Field>
      {margin !== null ? (
        <p className="text-admin-small">
          Ganancia por camiseta a {formatPrice(price)}:{" "}
          <strong className={margin < 0 ? "text-danger" : undefined}>{formatPrice(margin)}</strong>
          {price > 0 ? ` (${Math.round((margin / price) * 100)} %)` : ""}
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      {state.saved && !pending ? (
        <p role="status" className="text-sm font-semibold text-success">
          Costo guardado.
        </p>
      ) : null}
      <Button
        type="submit"
        size="panel"
        variant="secundario"
        disabled={pending}
        className="justify-self-start"
      >
        {pending ? "Guardando…" : "Guardar costo"}
      </Button>
    </form>
  );
}
