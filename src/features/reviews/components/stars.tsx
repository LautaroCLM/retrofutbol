import type { CSSProperties } from "react";

import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";

const filled = { "--icono-relleno": "currentColor" } as CSSProperties;

/** Estrellas de solo lectura; el número va en la etiqueta para lectores de pantalla. */
export function Stars({
  rating,
  size = "sm",
  className,
}: {
  rating: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const full = Math.round(rating);
  return (
    <span
      role="img"
      aria-label={`${rating.toLocaleString("es-AR")} de 5 estrellas`}
      className={cx("inline-flex text-signature", className)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={n <= full ? filled : undefined} className="inline-flex">
          <Icon name="estrella" size={size} className={n <= full ? undefined : "text-ink-500"} />
        </span>
      ))}
    </span>
  );
}
