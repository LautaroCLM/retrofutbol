import type { ComponentProps } from "react";

import { cx } from "@/lib/cx";

type TagProps = ComponentProps<"article"> & { eyelet?: "md" | "sm" };

/** La etiqueta del utilero: esmalte, borde de tinta de 2 px y ojal arriba al centro. */
export function Tag({ eyelet = "md", className, ...props }: TagProps) {
  return (
    <article
      className={cx(
        "relative rounded-etiqueta border-2 border-ink bg-tag",
        "before:absolute before:left-1/2 before:-translate-x-1/2 before:rounded-full before:border-2 before:border-ink before:bg-wall",
        eyelet === "md"
          ? "p-4 before:-top-[9px] before:size-4"
          : "p-3 before:-top-1.5 before:size-2.5",
        className,
      )}
      {...props}
    />
  );
}
