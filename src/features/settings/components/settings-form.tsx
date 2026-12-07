"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";

import { saveSettings, type SettingsState } from "../actions";
import type { FieldDef } from "@/features/catalog/taxonomies/config";

import type { SettingsId } from "../config";

type Props = { id: SettingsId; fields: FieldDef[]; initial: Record<string, string> };

export function SettingsForm({ id, fields, initial }: Props) {
  const [state, action, pending] = useActionState(saveSettings.bind(null, id), {
    error: null,
    fieldErrors: {},
    values: {},
    saved: false,
  } satisfies SettingsState);
  const sent = Object.keys(state.values).length > 0;
  const val = (name: string) => (sent ? (state.values[name] ?? "") : (initial[name] ?? ""));

  return (
    <form action={action} className="grid max-w-md gap-4" noValidate>
      {fields.map((field) => (
        <Field
          key={field.name}
          label={field.label}
          hint={field.hint}
          optional={field.optional}
          error={state.fieldErrors[field.name]}
        >
          {(p) => (
            <input
              {...p}
              name={field.name}
              type="text"
              inputMode={field.type === "number" ? "decimal" : undefined}
              defaultValue={val(field.name)}
              className={controlClasses("panel")}
            />
          )}
        </Field>
      ))}
      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      {state.saved ? (
        <p role="status" className="text-sm font-semibold text-success">
          Guardado.
        </p>
      ) : null}
      <Button type="submit" size="panel" disabled={pending} className="justify-self-start">
        {pending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}
