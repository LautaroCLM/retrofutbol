"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";

import { saveSizeChart, type SizeChartState } from "../actions";

type Props = {
  id: string | null;
  sizes: { id: string; label: string }[];
  initial: Record<string, string>;
};

export function ChartForm({ id, sizes, initial }: Props) {
  const [state, action, pending] = useActionState(saveSizeChart.bind(null, id), {
    error: null,
    values: {},
  } satisfies SizeChartState);
  const val = (name: string) =>
    Object.keys(state.values).length ? (state.values[name] ?? "") : (initial[name] ?? "");

  return (
    <form action={action} className="grid max-w-md gap-4" noValidate>
      {state.error ? (
        <p role="alert" className="font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      <Field label="Nombre" hint="Ej.: Molde retro clásico.">
        {(p) => (
          <input
            {...p}
            name="name"
            defaultValue={val("name")}
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <fieldset className="grid gap-2">
        <legend className="mb-1 font-bold">Medidas en cm</legend>
        <div className="grid grid-cols-[3rem_1fr_1fr] gap-2 text-admin-small text-muted">
          <span>Talle</span>
          <span>Ancho (axila a axila)</span>
          <span>Largo</span>
        </div>
        {sizes.map((s) => (
          <div key={s.id} className="grid grid-cols-[3rem_1fr_1fr] items-center gap-2">
            <span className="font-semibold">{s.label}</span>
            {(["chest", "length"] as const).map((kind) => (
              <input
                key={kind}
                name={`${kind}-${s.id}`}
                inputMode="decimal"
                aria-label={`${kind === "chest" ? "Ancho" : "Largo"} del talle ${s.label}`}
                defaultValue={val(`${kind}-${s.id}`)}
                className={controlClasses("panel")}
              />
            ))}
          </div>
        ))}
      </fieldset>
      <Field label="Aclaraciones" optional hint="Ej.: calce ajustado, pedí un talle más.">
        {(p) => (
          <input
            {...p}
            name="notes"
            defaultValue={val("notes")}
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <Button type="submit" size="panel" disabled={pending} className="justify-self-start">
        {pending ? "Guardando…" : "Guardar guía"}
      </Button>
    </form>
  );
}
