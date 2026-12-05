import type { ComponentProps } from "react";

import { cx } from "@/lib/cx";

import { Icon, type IconName } from "./icon";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: IconName;
  /** Texto accesible obligatorio: el ícono solo no se anuncia. */
  label: string;
  badge?: number;
};

export function IconButton({
  icon,
  label,
  badge,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={badge ? `${label} (${badge})` : label}
      className={cx(
        "relative inline-grid size-11 place-items-center rounded-chapa transition-colors duration-[var(--dur-fast)]",
        "hover:bg-ink/[.07] [.sobre-tinta_&]:hover:bg-cream-50/[.12]",
        className,
      )}
      {...props}
    >
      <Icon name={icon} />
      {badge ? (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-pill bg-signature px-1.5 text-xs font-bold text-ink"
        >
          {badge}
        </span>
      ) : null}
    </button>
  );
}
