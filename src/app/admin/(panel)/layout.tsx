import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { requireStaff } from "@/features/auth/staff";

export const metadata: Metadata = {
  title: { template: "%s · Panel TRF", default: "Panel TRF" },
  robots: { index: false, follow: false },
};

// Panel privado con sesión: no hay nada que precalcular para visitantes anónimos.
export const instant = false;

/**
 * Todo el panel exige un usuario del staff. La sesión se lee por pedido, así que va detrás
 * de un Suspense. Cada página y Server Action repite requireStaff(): el layout no es la barrera.
 */
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-admin-bg" />}>
      <StaffGate>{children}</StaffGate>
    </Suspense>
  );
}

async function StaffGate({ children }: { children: ReactNode }) {
  const staff = await requireStaff();
  return <AdminShell staff={staff}>{children}</AdminShell>;
}
