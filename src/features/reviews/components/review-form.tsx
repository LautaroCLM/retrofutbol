"use client";

import { useActionState, useState, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";

import { submitReview, type ReviewFormState } from "../actions";
import { COMMENT_MAX } from "../review";

const filled = { "--icono-relleno": "currentColor" } as CSSProperties;
const WORDS = ["", "Mala", "Regular", "Buena", "Muy buena", "Excelente"];

/** Estrellas y comentario de una camiseta del pedido. */
export function ReviewForm({
  token,
  productId,
  productName,
  initial,
}: {
  token: string;
  productId: string;
  productName: string;
  initial: { rating: number; comment: string } | null;
}) {
  const [state, action, pending] = useActionState(submitReview.bind(null, token, productId), {
    error: null,
    fieldErrors: {},
    saved: false,
  } satisfies ReviewFormState);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  // Controlado: React vacía los campos sueltos al enviar, y un error no debe borrar lo escrito.
  const [comment, setComment] = useState(initial?.comment ?? "");
  const shown = hover || rating;
  const group = `estrellas-${productId}`;

  return (
    <form action={action} className="grid gap-3" noValidate>
      <fieldset aria-describedby={state.fieldErrors.rating ? `${group}-error` : undefined}>
        <legend className="mb-1 text-sm font-semibold">¿Cuántas estrellas le das?</legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className={cx(
                "grid size-11 cursor-pointer place-items-center rounded-chapa text-signature",
                "has-focus-visible:outline-2 has-focus-visible:outline-ink",
              )}
              style={n <= shown ? filled : undefined}
            >
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
                aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}: ${WORDS[n]}`}
              />
              <Icon name="estrella" className={n <= shown ? undefined : "text-ink-500"} />
            </label>
          ))}
          <span aria-hidden="true" className="ml-2 text-sm font-semibold">
            {WORDS[shown]}
          </span>
        </div>
        {state.fieldErrors.rating ? (
          <p id={`${group}-error`} className="mt-1 text-sm font-semibold text-danger">
            {state.fieldErrors.rating}
          </p>
        ) : null}
      </fieldset>
      <label className="grid gap-1">
        <span className="text-sm font-semibold">
          Contanos qué te pareció <span className="font-normal text-muted">(opcional)</span>
        </span>
        <textarea
          name="comment"
          rows={3}
          maxLength={COMMENT_MAX}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={`La calidad, el talle, el envío de ${productName}…`}
          aria-invalid={state.fieldErrors.comment ? true : undefined}
          className="rounded-chapa border border-border-control bg-tag p-3"
        />
        {state.fieldErrors.comment ? (
          <span className="text-sm font-semibold text-danger">{state.fieldErrors.comment}</span>
        ) : null}
      </label>
      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      {state.saved && !pending ? (
        <p role="status" className="text-sm font-semibold text-success">
          ¡Gracias! La vamos a revisar y publicar en la tienda.
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Enviando…" : initial ? "Actualizar mi opinión" : "Enviar mi opinión"}
      </Button>
    </form>
  );
}
