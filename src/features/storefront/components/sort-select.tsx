"use client";

import { useRouter } from "next/navigation";

import { controlClasses } from "@/components/ui/field";

type Option = { value: string; label: string; href: string };

/** Cambia el orden al elegir. Sin JavaScript queda el orden actual y los filtros siguen andando. */
export function SortSelect({ options, current }: { options: Option[]; current: string }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <span className="sr-only lg:not-sr-only">Ordenar</span>
      <select
        value={current}
        onChange={(e) => {
          const next = options.find((o) => o.value === e.target.value);
          if (next) router.push(next.href);
        }}
        className={`${controlClasses()} w-auto pr-8`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
