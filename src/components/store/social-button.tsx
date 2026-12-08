import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import { INSTAGRAM, WHATSAPP } from "@/lib/social";

const REDES = {
  instagram: { url: INSTAGRAM.url, name: `Instagram ${INSTAGRAM.handle}`, short: "Instagram" },
  whatsapp: { url: WHATSAPP.url, name: `WhatsApp ${WHATSAPP.display}`, short: "WhatsApp" },
} as const;

type Props = {
  red: keyof typeof REDES;
  /** «icono»: botón redondo solo con el logo. «etiqueta»: píldora con el logo y un texto. */
  variant?: "icono" | "etiqueta";
  label?: string;
  /** Otra dirección de la misma red (ej. el catálogo de WhatsApp). */
  href?: string;
  className?: string;
};

/** Botón blanco con el logo de la red en negro. Abre en otra pestaña. */
export function SocialButton({ red, variant = "icono", label, href, className }: Props) {
  const r = REDES[red];
  const pill = variant === "etiqueta";
  return (
    <a
      href={href ?? r.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={pill ? undefined : `${r.name} (se abre en otra pestaña)`}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-pill border border-border-subtle bg-white font-semibold text-black no-underline shadow-[0_4px_12px_-6px_rgb(0_0_0/0.25)]",
        "transition-[scale,box-shadow] duration-[var(--dur-fast)] ease-out hover:shadow-[0_8px_20px_-8px_rgb(0_0_0/0.35)] active:scale-95",
        pill ? "h-12 px-6" : "size-11",
        className,
      )}
    >
      <Icon name={red} />
      {pill ? (
        <span>
          {label ?? r.short}
          <span className="sr-only"> en {r.short} (se abre en otra pestaña)</span>
        </span>
      ) : null}
    </a>
  );
}
