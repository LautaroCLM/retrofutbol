import { notFound } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";

/**
 * El panel todavía no tiene autenticación (llega en la Etapa 3.2 con requireStaff()).
 * Hasta entonces solo existe en desarrollo y nunca en un build de producción.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return <AdminShell>{children}</AdminShell>;
}
