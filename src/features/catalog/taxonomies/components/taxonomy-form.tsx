"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button, buttonClasses } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";

import { saveTaxonomy } from "../actions";
import type { FieldDef, TaxonomyKind } from "../config";
import type { SaveState } from "../types";

type Props = {
  kind: TaxonomyKind;
  singular: string;
  fields: FieldDef[];
  /** Valores iniciales como texto; con `editingId` el formulario edita en vez de crear. */
  initial: Record<string, string>;
  editingId?: string;
};

export function TaxonomyForm({ kind, singular, fields, initial, editingId }: Props) {
  const [state, action, pending] = useActionState(saveTaxonomy.bind(null, kind), {
    error: null,
    fieldErrors: {},
    values: initial,
  } satisfies SaveState);
  const value = (name: string) => state.values[name] ?? initial[name] ?? "";

  return (
    <form action={action} className="grid gap-4" noValidate>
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
      {fields.map((field) =>
        field.type === "checkbox" ? (
          <label
            key={field.name}
            className="flex min-h-11 items-center gap-3 text-admin-body font-semibold"
          >
            <input
              type="checkbox"
              name={field.name}
              defaultChecked={value(field.name) === "true"}
              className="size-5 accent-[var(--action)]"
            />
            {field.label}
          </label>
        ) : (
          <Field
            key={field.name}
            label={field.label}
            hint={field.hint}
            optional={field.optional}
            error={state.fieldErrors[field.name]}
          >
            {(p) =>
              field.type === "select" ? (
                <select
                  {...p}
                  name={field.name}
                  defaultValue={value(field.name)}
                  className={controlClasses("panel")}
                >
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  {...p}
                  name={field.name}
                  type={field.type}
                  inputMode={field.type === "number" ? "numeric" : undefined}
                  defaultValue={value(field.name)}
                  className={controlClasses("panel")}
                />
              )
            }
          </Field>
        ),
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="panel" disabled={pending}>
          {pending ? "Guardando…" : editingId ? "Guardar cambios" : `Agregar ${singular}`}
        </Button>
        {editingId ? (
          <Link
            href={`/admin/catalogo/${kind}`}
            className={buttonClasses({ variant: "secundario", size: "panel" })}
          >
            Cancelar
          </Link>
        ) : null}
      </div>
    </form>
  );
}
