"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { TurnstileWidget } from "@/features/orders/components/turnstile-widget";

import { requestOrderLink, type LookupState } from "../actions";

const INITIAL: LookupState = { error: null, fieldErrors: {}, done: false, values: {} };

export function LookupForm({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  const [state, action, pending] = useActionState(requestOrderLink, INITIAL);
  const err = state.fieldErrors;

  if (state.done) {
    return (
      <p
        role="status"
        className="rounded-etiqueta border border-border-subtle bg-tag p-4 font-semibold"
      >
        Si los datos coinciden con un pedido, te mandamos el link a ese email. Revisá también la
        carpeta de spam.
      </p>
    );
  }
  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-chapa bg-danger-soft px-3 py-2 font-semibold text-danger"
        >
          <Icon name="alerta" size="sm" className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Dejá este campo vacío
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Field label="Número de pedido" error={err.orderNumber} hint="Ej.: TRF-000123.">
        {(p) => (
          <input
            {...p}
            name="orderNumber"
            defaultValue={state.values.orderNumber}
            autoCapitalize="characters"
            className={controlClasses()}
          />
        )}
      </Field>
      <Field label="Email de la compra" error={err.email}>
        {(p) => (
          <input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.values.email}
            className={controlClasses()}
          />
        )}
      </Field>
      {turnstileSiteKey ? <TurnstileWidget siteKey={turnstileSiteKey} resetSignal={state} /> : null}
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Enviando…" : "Enviarme el link"}
      </Button>
    </form>
  );
}
