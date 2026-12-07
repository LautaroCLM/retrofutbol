"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";

import { saveInternalNotes, type OrderActionState } from "../actions";

const initial: OrderActionState = { error: null, done: false };

export function NotesForm({ orderId, notes }: { orderId: string; notes: string | null }) {
  const [state, action, pending] = useActionState(saveInternalNotes, initial);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <Field
        label="Notas internas"
        optional
        hint="Solo las ve el equipo."
        error={state.error ?? undefined}
      >
        {(p) => (
          <textarea
            {...p}
            name="internalNotes"
            rows={3}
            defaultValue={notes ?? ""}
            className={`${controlClasses("panel")} h-auto py-2`}
          />
        )}
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" size="panel" variant="secundario" disabled={pending}>
          {pending ? "Guardando…" : "Guardar nota"}
        </Button>
        {state.done ? (
          <span role="status" className="font-semibold text-success">
            Guardada
          </span>
        ) : null}
      </div>
    </form>
  );
}
