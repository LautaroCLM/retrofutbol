"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";

import { savePageAction, type PageFormState } from "../actions";

type Props = { slug: string; initial: { title: string; body: string; isPublished: boolean } };

export function PageForm({ slug, initial }: Props) {
  const [state, action, pending] = useActionState(savePageAction.bind(null, slug), {
    error: null,
    fieldErrors: {},
    saved: false,
    values: null,
  } satisfies PageFormState);
  const shown = state.values ?? initial;
  return (
    <form action={action} className="grid max-w-2xl gap-5" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-chapa bg-danger-soft px-3 py-2 font-semibold text-danger"
        >
          <Icon name="alerta" size="sm" className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}
      <Field label="Título" error={state.fieldErrors.title}>
        {(p) => (
          <input
            {...p}
            name="title"
            defaultValue={shown.title}
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <Field
        label="Texto"
        error={state.fieldErrors.body}
        hint="Una línea en blanco separa párrafos. «## Título» hace un subtítulo, «- » una lista, «**negrita**» resalta y «[texto](https://…)» arma un enlace."
      >
        {(p) => (
          <textarea
            {...p}
            name="body"
            rows={16}
            defaultValue={shown.body}
            className={`${controlClasses("panel")} h-auto py-2 font-mono`}
          />
        )}
      </Field>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={shown.isPublished}
          className="size-5 accent-[var(--action)]"
        />
        Publicada en la tienda
      </label>
      <div className="flex items-center gap-3">
        <Button type="submit" size="panel" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </Button>
        {state.saved ? (
          <span role="status" className="font-semibold text-success">
            Guardado
          </span>
        ) : null}
      </div>
    </form>
  );
}
