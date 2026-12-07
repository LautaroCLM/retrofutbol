"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { adminAuth } from "@/lib/firebase/admin";
import { signInWithPassword } from "@/lib/firebase/identity";

import { parseRole } from "./roles";
import { signInSchema } from "./schemas";
import { LOGIN_PATH, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "./session";
import type { SignInState } from "./types";

// El mismo mensaje para email inexistente y contraseña incorrecta: no revela qué cuentas existen.
const WRONG_CREDENTIALS = "El email o la contraseña no son correctos.";

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const parsed = signInSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? WRONG_CREDENTIALS, email };
  }
  const { email: cleanEmail, password } = parsed.data;
  const fail = (error: string): SignInState => ({ error, email: cleanEmail });

  const result = await signInWithPassword(cleanEmail, password);
  if (!result.ok) {
    if (result.reason === "rate_limited") {
      return fail("Demasiados intentos. Esperá unos minutos y volvé a probar.");
    }
    if (result.reason === "unavailable") {
      return fail("No pudimos conectar con el servicio de acceso. Probá de nuevo en un momento.");
    }
    return fail(WRONG_CREDENTIALS);
  }

  // Una cuenta de Auth sin rol de staff no entra al panel (y no se le emite sesión).
  const auth = adminAuth();
  const decoded = await auth.verifyIdToken(result.idToken);
  if (!parseRole(decoded.role)) return fail("Esta cuenta no tiene acceso al panel.");

  const sessionCookie = await auth.createSessionCookie(result.idToken, {
    expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
  });
  (await cookies()).set(SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect(LOGIN_PATH);
}
