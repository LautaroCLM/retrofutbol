"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { uploadImages, type ImageFormState } from "../actions";

export function UploadForm({ productId, remaining }: { productId: string; remaining: number }) {
  const [state, action, pending] = useActionState(uploadImages.bind(null, productId), {
    error: null,
    done: false,
  } satisfies ImageFormState);

  if (remaining <= 0) return <p className="text-muted">Llegaste al máximo de fotos.</p>;
  return (
    <form action={action} className="grid max-w-md gap-3">
      <label className="grid gap-1 text-sm font-semibold">
        Agregar fotos
        <input
          type="file"
          name="files"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          required
          className="rounded-chapa border border-border-control bg-tag p-2 text-admin-body font-normal"
        />
        <span className="text-[13px] font-normal text-muted">
          JPG, PNG, WebP o AVIF, hasta 10 MB cada una. La primera es la portada.
        </span>
      </label>
      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}
      {state.done ? (
        <p role="status" className="text-sm font-semibold text-success">
          Fotos agregadas.
        </p>
      ) : null}
      <Button
        type="submit"
        size="panel"
        variant="secundario"
        disabled={pending}
        className="justify-self-start"
      >
        {pending ? "Subiendo…" : "Subir fotos"}
      </Button>
    </form>
  );
}
