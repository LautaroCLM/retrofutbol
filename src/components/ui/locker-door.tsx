import Link from "next/link";

import { cx } from "@/lib/cx";

type LockerDoorProps = {
  href: string;
  decade: string;
  current?: boolean;
};

/** Selector de época del catálogo. */
export function LockerDoor({ href, decade, current }: LockerDoorProps) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cx(
        "inline-flex h-11 items-center rounded-pill border px-5 font-semibold no-underline transition-colors duration-[var(--dur-fast)]",
        current
          ? "border-ink bg-ink text-cream-50"
          : "border-border-subtle bg-tag hover:border-ink",
      )}
    >
      {decade}
    </Link>
  );
}
