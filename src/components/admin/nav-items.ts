import type { IconName } from "@/components/ui/icon";

export type AdminNavItem = { href: string; label: string; icon: IconName };

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Inicio", icon: "inicio" },
  { href: "/admin/pedidos", label: "Pedidos", icon: "pedidos" },
  { href: "/admin/productos", label: "Productos", icon: "camiseta" },
  { href: "/admin/stock", label: "Stock", icon: "stock" },
  { href: "/admin/resenas", label: "Reseñas", icon: "estrella" },
  { href: "/admin/catalogo", label: "Catálogo", icon: "etiquetas" },
  { href: "/admin/paginas", label: "Páginas", icon: "ojo" },
  { href: "/admin/configuracion", label: "Configuración", icon: "ajustes" },
];

export function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}
