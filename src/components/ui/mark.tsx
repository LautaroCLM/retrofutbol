import { cx } from "@/lib/cx";

type MarkProps =
  { kind: "oferta"; percent: number } | { kind: "nuevo" | "ultimo" | "agotado"; percent?: never };

/**
 * Marcas de producto. Regla "una forma por marca": solo Oferta va en tinta llena
 * y solo Nuevo va en contorno; Último y Agotado son texto.
 */
export function Mark(props: MarkProps) {
  const base =
    "inline-flex h-6 items-center whitespace-nowrap rounded-chapa text-[13px] leading-none font-bold";
  switch (props.kind) {
    case "oferta":
      return (
        <span className={cx(base, "bg-ink px-2 text-cream-50")}>Oferta −{props.percent}%</span>
      );
    case "nuevo":
      return <span className={cx(base, "border-2 border-ink px-2")}>Nuevo</span>;
    case "ultimo":
      return <span className={base}>Último talle</span>;
    case "agotado":
      return <span className={cx(base, "text-muted line-through")}>Agotado</span>;
  }
}
