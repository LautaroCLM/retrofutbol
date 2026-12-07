import Link from "next/link";

import { cx } from "@/lib/cx";

import type { Period, PeriodKey } from "../period";

const PRESETS: { key: PeriodKey; label: string }[] = [
  { key: "hoy", label: "Hoy" },
  { key: "7d", label: "7 días" },
  { key: "30d", label: "30 días" },
  { key: "mes", label: "Este mes" },
];

/** Selector de período en una sola fila: atajos como links y un rango con fechas (formulario GET). */
export function PeriodPicker({ period }: { period: Period }) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <nav aria-label="Período" className="flex gap-1">
        {PRESETS.map((p) => (
          <Link
            key={p.key}
            href={`/admin?periodo=${p.key}`}
            aria-current={p.key === period.key ? "page" : undefined}
            className={cx(
              "flex h-10 items-center rounded-chapa px-3 font-semibold no-underline",
              p.key === period.key ? "bg-selected text-cream-50" : "bg-cream-200 text-strong",
            )}
          >
            {p.label}
          </Link>
        ))}
      </nav>
      <form className="flex flex-wrap items-end gap-2">
        <input type="hidden" name="periodo" value="rango" />
        <label className="grid text-admin-small text-muted">
          Desde
          <input
            type="date"
            name="desde"
            defaultValue={period.key === "rango" ? period.days[0] : undefined}
            className="h-10 rounded-chapa border border-border-control bg-tag px-2 text-admin-body text-strong"
          />
        </label>
        <label className="grid text-admin-small text-muted">
          Hasta
          <input
            type="date"
            name="hasta"
            defaultValue={period.key === "rango" ? period.days.at(-1) : undefined}
            className="h-10 rounded-chapa border border-border-control bg-tag px-2 text-admin-body text-strong"
          />
        </label>
        <button
          type="submit"
          className={cx(
            "h-10 rounded-chapa px-3 font-semibold",
            period.key === "rango" ? "bg-selected text-cream-50" : "bg-cream-200 text-strong",
          )}
        >
          Ver rango
        </button>
      </form>
    </div>
  );
}
