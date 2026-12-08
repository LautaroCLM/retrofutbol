import Link from "next/link";
import type { ComponentProps } from "react";

import { cx } from "@/lib/cx";

type Variant = "primario" | "secundario" | "texto";
type Size = "tienda" | "panel";

type StyleProps = { variant?: Variant; size?: Size; full?: boolean };

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-semibold no-underline " +
  "transition-[background-color,transform] duration-[var(--dur-fast)] ease-out active:scale-[.97] " +
  "disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-disabled disabled:shadow-none disabled:active:scale-100";

const variants: Record<Variant, string> = {
  primario: "bg-action text-cream-50 hover:bg-action-hover",
  secundario:
    "bg-tag text-strong shadow-[inset_0_0_0_1px_var(--border-control)] hover:bg-cream-200",
  texto: "h-auto px-0 py-2 font-semibold underline",
};

const sizes: Record<Size, string> = {
  tienda: "h-[var(--btn-height)] px-6 text-lg",
  panel: "h-[var(--btn-height-admin)] px-4 text-admin-body",
};

export function buttonClasses({ variant = "primario", size = "tienda", full }: StyleProps) {
  return cx(base, variants[variant], variant !== "texto" && sizes[size], full && "w-full");
}

type ButtonProps = ComponentProps<"button"> & StyleProps;

export function Button({ variant, size, full, className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClasses({ variant, size, full }), className)}
      {...props}
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & StyleProps;

export function ButtonLink({ variant, size, full, className, ...props }: ButtonLinkProps) {
  return <Link className={cx(buttonClasses({ variant, size, full }), className)} {...props} />;
}
