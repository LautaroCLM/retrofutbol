import { useId, type ReactNode } from "react";

import { cx } from "@/lib/cx";

import { Icon } from "./icon";

export type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: (control: ControlProps) => ReactNode;
};

/** Etiqueta, ayuda y error conectados al control por id; el error se anuncia con ícono y texto, nunca solo color. */
export function Field({ label, hint, error, optional, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("grid gap-1", className)} data-error={error ? "" : undefined}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {optional ? <span className="font-normal text-muted"> (opcional)</span> : null}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        ...(error ? { "aria-invalid": true } : {}),
      })}
      {error ? (
        <p id={errorId} className="flex items-center gap-1 text-sm font-semibold text-danger">
          <Icon name="alerta" size="sm" />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Clases del control de formulario (input, select o textarea). */
export function controlClasses(size: "tienda" | "panel" = "tienda") {
  return cx(
    "w-full rounded-chapa border border-border-control bg-tag px-3 transition-colors duration-[var(--dur-fast)]",
    "placeholder:text-ink-500 hover:border-ink-700 focus-visible:border-2 focus-visible:border-ink focus-visible:outline-offset-1",
    "aria-invalid:border-2 aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-disabled",
    size === "tienda" ? "h-[var(--field-height)]" : "h-[var(--field-height-admin)] text-admin-body",
  );
}
