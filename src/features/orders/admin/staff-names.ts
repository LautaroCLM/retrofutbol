import "server-only";

import { adminAuth } from "@/lib/firebase/admin";

/** Nombre visible de cada uid que aparece en el historial (checkout y sistema no son cuentas). */
export async function resolveStaffNames(uids: string[]): Promise<Record<string, string>> {
  const real = [...new Set(uids)].filter((u) => u !== "system" && u !== "checkout").slice(0, 100);
  if (real.length === 0) return {};
  try {
    const { users } = await adminAuth().getUsers(real.map((uid) => ({ uid })));
    return Object.fromEntries(users.map((u) => [u.uid, u.displayName ?? u.email ?? "Equipo"]));
  } catch {
    return {};
  }
}
