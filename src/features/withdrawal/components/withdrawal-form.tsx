"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { CopyButton } from "@/features/orders/components/copy-button";
import { TurnstileWidget } from "@/features/orders/components/turnstile-widget";

import { submitWithdrawal, type WithdrawalState } from "../actions";

const INITIAL: WithdrawalState = { error: null, fieldErrors: {}, code: null, values: {} };

export function WithdrawalForm({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  const [state, action, pending] = useActionState(submitWithdrawal, INITIAL);
  const v = state.values;
  const err = state.fieldErrors;

  if (state.code) {
    return (
      <div
        role="status"
        className="grid gap-4 rounded-etiqueta border border-border-subtle bg-tag p-4"
      >
        <h2 className="display text-display-xs">Recibimos tu solicitud</h2>
        <p>Guardá tu código de trámite:</p>
        <p className="flex items-center gap-3">
          <strong className="num-tab text-2xl">{state.code}</strong>
          <CopyButton value={state.code} label="Código de trámite" />
        </p>
        <p>Es tu constancia del trámite. Nos vamos a comunicar con vos para coordinar los pasos.</p>
        <Link href="/" className="font-bold underline">
          Volver al inicio
        </Link>
      </div>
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
      <Field
        label="Número de pedido"
        error={err.orderNumber}
        hint="Lo encontrás en el email y en la página de tu pedido. Ej.: TRF-000123."
      >
        {(p) => (
          <input
            {...p}
            name="orderNumber"
            defaultValue={v.orderNumber}
            autoCapitalize="characters"
            className={controlClasses()}
          />
        )}
      </Field>
      <Field label="Nombre y apellido" error={err.fullName}>
        {(p) => (
          <input
            {...p}
            name="fullName"
            autoComplete="name"
            defaultValue={v.fullName}
            className={controlClasses()}
          />
        )}
      </Field>
      <Field label="Email" error={err.email}>
        {(p) => (
          <input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={v.email}
            className={controlClasses()}
          />
        )}
      </Field>
      <Field label="Teléfono" optional error={err.phone}>
        {(p) => (
          <input
            {...p}
            name="phone"
            type="tel"
            autoComplete="tel"
            defaultValue={v.phone}
            className={controlClasses()}
          />
        )}
      </Field>
      <Field label="Motivo" optional error={err.reason}>
        {(p) => (
          <textarea
            {...p}
            name="reason"
            rows={3}
            defaultValue={v.reason}
            className={`${controlClasses()} h-auto py-2`}
          />
        )}
      </Field>
      {turnstileSiteKey ? <TurnstileWidget siteKey={turnstileSiteKey} resetSignal={state} /> : null}
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Enviando…" : "Solicitar el arrepentimiento"}
      </Button>
    </form>
  );
}
