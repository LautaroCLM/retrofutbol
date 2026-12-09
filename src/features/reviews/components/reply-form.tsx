"use client";

import { useActionState } from "react";

import { replyReview, type ReplyFormState } from "../actions";
import { REPLY_MAX } from "../review";

/** Respuesta pública del negocio, debajo de la reseña. */
export function ReplyForm({ id, reply }: { id: string; reply: string | null }) {
  const [state, action, pending] = useActionState(replyReview.bind(null, id), {
    error: null,
    saved: false,
  } satisfies ReplyFormState);
  return (
    <form action={action} className="grid max-w-xl gap-2">
      <label className="grid gap-1 text-admin-small font-semibold">
        Tu respuesta (se ve en la tienda; vacía la borra)
        <textarea
          name="reply"
          rows={2}
          maxLength={REPLY_MAX}
          defaultValue={reply ?? ""}
          placeholder="¡Gracias por elegirnos!"
          className="rounded-chapa border border-border-control bg-tag p-2 font-normal"
        />
      </label>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-chapa bg-cream-200 px-3 font-semibold disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Guardar respuesta"}
        </button>
        {state.saved && !pending ? (
          <span role="status" className="text-admin-small font-semibold text-success">
            Guardada.
          </span>
        ) : null}
        {state.error ? (
          <span role="alert" className="text-admin-small font-semibold text-danger">
            {state.error}
          </span>
        ) : null}
      </div>
    </form>
  );
}
