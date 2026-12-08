"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { TurnstileWidget } from "@/features/orders/components/turnstile-widget";
import { cx } from "@/lib/cx";

import { requestStockAlert, type StockAlertState } from "../actions";

const INITIAL: StockAlertState = { error: null, fieldErrors: {}, done: null };

type Props = {
  productId: string;
  /** Talles agotados de la camiseta. */
  sizes: { variantId: string; label: string }[];
  turnstileSiteKey: string | null;
  /** Con la camiseta entera agotada el formulario arranca abierto. */
  defaultOpen?: boolean;
};

/** «Avisame cuando vuelva»: la persona deja su email para un talle agotado. */
export function StockAlertForm({ productId, sizes, turnstileSiteKey, defaultOpen }: Props) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const [state, action, pending] = useActionState(requestStockAlert, INITIAL);
  const err = state.fieldErrors;

  if (sizes.length === 0) return null;

  if (state.done) {
    return (
      <p
        role="status"
        className="flex items-start gap-2 rounded-etiqueta bg-cream-100 p-4 text-sm font-semibold"
      >
        <Icon name="check" size="sm" className="mt-0.5 shrink-0" />
        Listo: te escribimos a {state.done.email} cuando vuelva el talle {state.done.sizeLabel}.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="justify-self-start text-sm font-semibold underline underline-offset-4"
      >
        ¿No está tu talle? Avisame cuando vuelva
      </button>
    );
  }

  return (
    <form
      action={action}
      noValidate
      className="grid gap-4 rounded-etiqueta border border-border-subtle bg-cream-100 p-4"
    >
      <div>
        <p className="font-bold">Avisame cuando vuelva</p>
        <p className="text-sm text-muted">
          Te mandamos un email cuando entre el talle. Solo lo usamos para eso.
        </p>
      </div>
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-chapa bg-danger-soft px-3 py-2 text-sm font-semibold text-danger"
        >
          <Icon name="alerta" size="sm" className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}
      <input type="hidden" name="productId" value={productId} />
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Dejá este campo vacío
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Talle</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <label key={size.variantId}>
              <input
                type="radio"
                name="variantId"
                value={size.variantId}
                defaultChecked={sizes.length === 1}
                className="peer sr-only"
              />
              <span
                className={cx(
                  "grid h-10 min-w-12 cursor-pointer place-items-center rounded-chapa border border-border-control bg-tag px-3 font-semibold",
                  "peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2",
                )}
              >
                {size.label}
              </span>
            </label>
          ))}
        </div>
        {err.variantId ? (
          <p className="mt-1 text-sm font-semibold text-danger">{err.variantId}</p>
        ) : null}
      </fieldset>

      <Field label="Email" error={err.email}>
        {(p) => (
          <input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            className={controlClasses()}
          />
        )}
      </Field>
      {turnstileSiteKey ? <TurnstileWidget siteKey={turnstileSiteKey} resetSignal={state} /> : null}
      <Button type="submit" disabled={pending} full>
        {pending ? "Anotando…" : "Avisame"}
      </Button>
    </form>
  );
}
