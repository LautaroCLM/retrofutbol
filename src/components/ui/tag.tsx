import type { ComponentProps } from "react";

import { cx } from "@/lib/cx";

/** Ficha blanca de borde suave: el bloque de datos y compra. */
export function Tag({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cx("rounded-etiqueta border border-border-subtle bg-tag p-5", className)}
      {...props}
    />
  );
}
