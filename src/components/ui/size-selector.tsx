"use client";

import { useId } from "react";

import { cx } from "@/lib/cx";

export type SizeOption = { label: string; stock: number };

type SizeSelectorProps = {
  sizes: SizeOption[];
  value: string | null;
  onChange: (label: string) => void;
  legend?: string;
  compact?: boolean;
};

/**
 * Selector de talle como grupo de radios nativos: flechas del teclado, foco y lectura de pantalla
 * vienen del navegador. Sin stock queda deshabilitado y tachado; con una unidad muestra "Último".
 */
export function SizeSelector({
  sizes,
  value,
  onChange,
  legend = "Talle",
  compact,
}: SizeSelectorProps) {
  const name = useId();
  const hasLast = sizes.some((size) => size.stock === 1);
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className={cx("grid grid-cols-4 gap-2", hasLast && "mb-4")}>
        {sizes.map((size) => {
          const soldOut = size.stock <= 0;
          return (
            <label key={size.label} className="relative">
              <input
                type="radio"
                name={name}
                value={size.label}
                checked={value === size.label}
                disabled={soldOut}
                onChange={() => onChange(size.label)}
                className="peer sr-only"
              />
              <span
                className={cx(
                  "display grid place-items-center rounded-chapa border-2 border-ink bg-tag normal-case",
                  "transition-colors duration-[var(--dur-fast)] hover:bg-cream-200",
                  "peer-checked:border-selected peer-checked:bg-selected peer-checked:text-cream-50",
                  "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
                  "peer-disabled:cursor-not-allowed peer-disabled:border-border-subtle peer-disabled:bg-transparent peer-disabled:text-disabled peer-disabled:line-through",
                  compact ? "h-10 text-lg" : "h-[var(--size-height)] text-display-xs",
                )}
              >
                {size.label}
                {soldOut ? <span className="sr-only"> (agotado)</span> : null}
              </span>
              {size.stock === 1 ? (
                <span className="absolute top-[calc(100%+4px)] left-1/2 -translate-x-1/2 text-[11px] leading-none font-bold whitespace-nowrap">
                  Último
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
