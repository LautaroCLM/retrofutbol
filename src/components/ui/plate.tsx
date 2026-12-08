import Link from "next/link";

import { cx } from "@/lib/cx";

/** Monograma PROVISORIO: se reemplaza por el logo original en vector cuando esté en assets/brand/ (D4). */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cx("size-10 shrink-0", className)}>
      <circle cx="20" cy="20" r="20" fill="var(--ink-900)" />
      <circle cx="20" cy="20" r="17" fill="var(--cream-50)" />
      <circle
        cx="20"
        cy="20"
        r="14.5"
        fill="var(--cream-100)"
        stroke="var(--ink-900)"
        strokeWidth="1.5"
      />
      <text
        x="20"
        y="24"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontWeight="900"
        fontSize="11.5"
        fill="var(--blue-500)"
        stroke="var(--ink-900)"
        strokeWidth=".6"
      >
        TRF
      </text>
    </svg>
  );
}

type PlateProps = { href?: string; label?: string; className?: string };

/** Logo y nombre. Toma el color del texto de su contenedor. */
export function Plate({ href = "/", label = "Todo Retro Fútbol", className }: PlateProps) {
  return (
    <Link href={href} className={cx("inline-flex items-center gap-2.5 no-underline", className)}>
      <Monogram className="size-9" />
      <span className="display text-[17px] leading-none whitespace-nowrap">{label}</span>
    </Link>
  );
}
