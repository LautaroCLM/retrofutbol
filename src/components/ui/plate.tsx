import Image from "next/image";
import Link from "next/link";

import { cx } from "@/lib/cx";

/** Logo original de la marca (recorte circular de assets/brand/logo-original.jpg). Decorativo: el nombre va al lado. */
export function Monogram({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/logo.png"
      alt=""
      width={80}
      height={80}
      className={cx("size-10 shrink-0", className)}
    />
  );
}

type PlateProps = { href?: string; label?: string; className?: string };

/** Logo y nombre. Toma el color del texto de su contenedor. */
export function Plate({ href = "/", label = "Todo Retro Fútbol", className }: PlateProps) {
  return (
    <Link href={href} className={cx("inline-flex items-center gap-2.5 no-underline", className)}>
      <Monogram className="size-11" />
      <span className="display text-[17px] leading-none whitespace-nowrap">{label}</span>
    </Link>
  );
}
