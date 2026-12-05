import { cx } from "@/lib/cx";
import { formatPrice } from "@/lib/format";

type PriceProps = {
  price: number;
  compareAt?: number | null;
  size?: "etiqueta" | "estante";
  className?: string;
};

/** Precio actual en Display y, si hay oferta, el anterior tachado debajo. */
export function Price({ price, compareAt, size = "etiqueta", className }: PriceProps) {
  const showCompare = compareAt != null && compareAt > price;
  return (
    <p
      className={cx(
        "num-tab",
        size === "etiqueta" ? "text-right" : "flex flex-wrap items-baseline gap-x-2",
        className,
      )}
    >
      <span className="sr-only">Precio: </span>
      <span
        className={cx(
          "display normal-case",
          size === "etiqueta" ? "text-[30px] leading-none" : "text-display-xs",
        )}
      >
        {formatPrice(price)}
      </span>
      {showCompare ? (
        <s className={cx("text-[13px] text-muted", size === "etiqueta" && "mt-0.5 block")}>
          <span className="sr-only">Antes: </span>
          {formatPrice(compareAt)}
        </s>
      ) : null}
    </p>
  );
}
