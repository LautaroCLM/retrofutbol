import { requireStaff } from "@/features/auth/staff";

export const instant = false;

export default async function AdminHome() {
  // Cada página del panel verifica por su cuenta: el layout no alcanza como barrera.
  await requireStaff();
  return (
    <>
      <h1 className="text-admin-h1 font-bold">Panel</h1>
      <p className="mt-2 text-muted">
        Estructura del panel. El inicio con tareas y ventas llega en la Etapa 3.7.
      </p>
    </>
  );
}
