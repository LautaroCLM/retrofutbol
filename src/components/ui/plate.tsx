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
        y="25"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontWeight="900"
        fontSize="15"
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

/** Placa esmaltada con triple filete: la firma del cartel. */
export function Plate({ href = "/", label = "Todo Retro Fútbol", className }: PlateProps) {
  return (
    <Link
      href={href}
      className={cx(
        "inline-flex items-center gap-2 rounded-[6px] bg-cream-50 py-[5px] pr-3.5 pl-[5px] text-ink no-underline",
        "shadow-[inset_0_0_0_2px_var(--ink-900),inset_0_0_0_4px_var(--cream-50),inset_0_0_0_5px_var(--ink-900)]",
        className,
      )}
    >
      <Monogram />
      <span className="display text-[22px] leading-none tracking-[.01em] whitespace-nowrap normal-case">
        {label}
      </span>
    </Link>
  );
}
