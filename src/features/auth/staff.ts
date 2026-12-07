import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { adminAuth } from "@/lib/firebase/admin";

import { parseRole } from "./roles";
import { LOGIN_PATH, SESSION_COOKIE } from "./session";
import type { StaffMember } from "./types";

/**
 * Usuario del panel de este pedido, o null. Verifica la cookie de sesión con el Admin SDK
 * (firma, vencimiento y revocación) y exige el custom claim `role`: una cuenta de Auth sin rol
 * no es staff. Se memoriza por pedido.
 */
export const getStaffMember = cache(async (): Promise<StaffMember | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;

  // Verificar el vencimiento lee la hora actual: Next.js pide marcarlo como trabajo de pedido.
  await io();
  try {
    const claims = await adminAuth().verifySessionCookie(cookie, true);
    const role = parseRole(claims.role);
    if (!role) return null;
    const name = typeof claims.name === "string" && claims.name ? claims.name : claims.email;
    return { userId: claims.uid, role, displayName: name ?? "Equipo TRF" };
  } catch {
    return null;
  }
});

/** Barrera de cada página y Server Action del panel. Sin sesión de staff, al login. */
export async function requireStaff(): Promise<StaffMember> {
  const staff = await getStaffMember();
  if (!staff) redirect(LOGIN_PATH);
  return staff;
}

/** Para configuración del negocio y gestión de usuarios del panel. */
export async function requireOwner(): Promise<StaffMember> {
  const staff = await requireStaff();
  if (staff.role !== "owner") redirect("/admin");
  return staff;
}
