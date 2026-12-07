"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";

import { ACTION_LABELS } from "../../transitions";
import type { OrderStatus } from "../../types";
import { changeOrderStatus, type OrderActionState } from "../actions";

const initial: OrderActionState = { error: null, done: false };

type Props = { orderId: string; next: OrderStatus[] };

/** La acción principal (primer paso válido) y, aparte, cancelar. Enviar pide el seguimiento. */
export function StatusActions({ orderId, next }: Props) {
  const [state, action, pending] = useActionState(changeOrderStatus, initial);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const primary = next.find((s) => s !== "cancelled");
  const canCancel = next.includes("cancelled");
  if (!primary && !canCancel)
    return <p className="text-muted">Este pedido ya no admite cambios.</p>;

  return (
    <div className="grid gap-4">
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-chapa bg-danger-soft px-3 py-2 font-semibold text-danger"
        >
          <Icon name="alerta" size="sm" className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      ) : null}

      {primary ? (
        <form action={action} className="grid gap-3">
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="to" value={primary} />
          {primary === "shipped" ? (
            <>
              <Field label="Correo o transporte" optional>
                {(p) => <input {...p} name="carrier" className={controlClasses("panel")} />}
              </Field>
              <Field label="Código de seguimiento" optional>
                {(p) => <input {...p} name="trackingCode" className={controlClasses("panel")} />}
              </Field>
              <Field label="Link de seguimiento" optional>
                {(p) => (
                  <input {...p} name="trackingUrl" type="url" className={controlClasses("panel")} />
                )}
              </Field>
            </>
          ) : null}
          <Field label="Nota para el historial" optional>
            {(p) => <input {...p} name="note" className={controlClasses("panel")} />}
          </Field>
          <Button type="submit" size="panel" disabled={pending} className="justify-self-start">
            {pending ? "Guardando…" : ACTION_LABELS[primary]}
          </Button>
        </form>
      ) : null}

      {canCancel ? (
        confirmCancel ? (
          <form action={action} className="grid gap-3 rounded-etiqueta border-2 border-danger p-3">
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="to" value="cancelled" />
            <p className="font-semibold">
              Se devuelve el stock reservado y no se puede deshacer. ¿Cancelar el pedido?
            </p>
            <Field label="Motivo" optional>
              {(p) => <input {...p} name="note" className={controlClasses("panel")} />}
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="panel" disabled={pending}>
                {pending ? "Cancelando…" : "Sí, cancelar pedido"}
              </Button>
              <Button
                size="panel"
                variant="secundario"
                disabled={pending}
                onClick={() => setConfirmCancel(false)}
              >
                No, volver
              </Button>
            </div>
          </form>
        ) : (
          <Button
            variant="texto"
            className="justify-self-start text-danger"
            onClick={() => setConfirmCancel(true)}
          >
            Cancelar pedido
          </Button>
        )
      ) : null}
    </div>
  );
}
