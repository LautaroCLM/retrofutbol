"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";

import { signIn } from "../actions";
import type { SignInState } from "../types";

const INITIAL: SignInState = { error: null, email: "" };

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, INITIAL);

  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-chapa bg-danger-soft px-3 py-2 text-admin-body font-semibold text-danger"
        >
          <Icon name="alerta" size="sm" className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}
      <Field label="Email">
        {(p) => (
          <input
            {...p}
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            required
            defaultValue={state.email}
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <Field label="Contraseña">
        {(p) => (
          <input
            {...p}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={controlClasses("panel")}
          />
        )}
      </Field>
      <Button type="submit" size="panel" full disabled={pending} className="mt-2">
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
