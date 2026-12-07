import type { StaffRole } from "./types";

/** El rol viaja en el token como custom claim `role`. Cualquier otro valor no da acceso. */
export function parseRole(claim: unknown): StaffRole | null {
  return claim === "owner" || claim === "staff" ? claim : null;
}
