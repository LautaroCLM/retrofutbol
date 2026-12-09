import { cx } from "@/lib/cx";

export type IconName =
  | "bolsa"
  | "menu"
  | "buscar"
  | "cerrar"
  | "filtro"
  | "orden"
  | "chevron-der"
  | "flecha-diagonal"
  | "chevron-izq"
  | "chevron-abajo"
  | "mas"
  | "menos"
  | "papelera"
  | "check"
  | "whatsapp"
  | "instagram"
  | "camion"
  | "local"
  | "tarjeta"
  | "banco"
  | "cambio"
  | "copiar"
  | "camara"
  | "arrastrar"
  | "inicio"
  | "pedidos"
  | "camiseta"
  | "stock"
  | "etiquetas"
  | "ajustes"
  | "alerta"
  | "reloj"
  | "ojo"
  | "duplicar"
  | "salir"
  | "corazon"
  | "estrella";

type IconProps = {
  name: IconName;
  size?: "md" | "sm";
  className?: string;
};

/** Ícono decorativo del sprite propio (24×24, trazo 2 px). El texto accesible lo pone el control que lo contiene. */
export function Icon({ name, size = "md", className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cx("shrink-0", size === "md" ? "size-6" : "size-[18px]", className)}
    >
      <use href={`/iconos.svg#${name}`} />
    </svg>
  );
}
