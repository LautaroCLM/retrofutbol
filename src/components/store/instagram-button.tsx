import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import { INSTAGRAM } from "@/lib/social";

type Props = {
  /** «icono»: botón redondo solo con el logo. «etiqueta»: píldora con el logo y un texto. */
  variant?: "icono" | "etiqueta";
  label?: string;
  className?: string;
};

/** Botón blanco con el logo de Instagram en negro. Abre el perfil en otra pestaña. */
export function InstagramButton({ variant = "icono", label = "Seguinos", className }: Props) {
  const pill = variant === "etiqueta";
  return (
    <a
      href={INSTAGRAM.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={pill ? undefined : `Instagram ${INSTAGRAM.handle} (se abre en otra pestaña)`}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-pill border border-border-subtle bg-white font-semibold text-black no-underline shadow-[0_4px_12px_-6px_rgb(0_0_0/0.25)]",
        "transition-[scale,box-shadow] duration-[var(--dur-fast)] ease-out hover:shadow-[0_8px_20px_-8px_rgb(0_0_0/0.35)] active:scale-95",
        pill ? "h-12 px-6" : "size-11",
        className,
      )}
    >
      <Icon name="instagram" />
      {pill ? (
        <span>
          {label}
          <span className="sr-only"> en Instagram (se abre en otra pestaña)</span>
        </span>
      ) : null}
    </a>
  );
}
