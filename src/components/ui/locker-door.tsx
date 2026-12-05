import Link from "next/link";

import { cx } from "@/lib/cx";

type LockerDoorProps = {
  href: string;
  decade: string;
  count?: number;
  current?: boolean;
  size?: "armario" | "casillero";
};

/** Puerta de armario por época: chapa azul TRF, tres rejillas y la década en esténcil. */
export function LockerDoor({ href, decade, count, current, size = "armario" }: LockerDoorProps) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cx(
        "relative flex min-w-0 flex-col rounded-t-chapa px-2.5 py-2 no-underline transition-colors duration-[var(--dur-fast)]",
        current ? "bg-selected text-cream-50" : "bg-locker text-ink hover:bg-locker-hover",
        size === "armario" ? "h-[90px] lg:h-32" : "h-[60px] lg:h-16",
      )}
    >
      {[0, 1, 2].map((vent) => (
        <i
          key={vent}
          aria-hidden="true"
          className={cx(
            "mb-[5px] block h-1 rounded-sm bg-current opacity-85",
            size === "armario" ? "w-[34px]" : "w-6",
          )}
        />
      ))}
      <span
        className={cx(
          "stencil mt-auto",
          size === "armario" ? "text-[34px] lg:text-[56px]" : "text-display-xs",
        )}
      >
        {decade}
      </span>
      {count != null ? (
        <span className="absolute top-2 right-2.5 text-[13px] font-bold">
          {count}
          <span className="sr-only"> camisetas</span>
        </span>
      ) : null}
    </Link>
  );
}
