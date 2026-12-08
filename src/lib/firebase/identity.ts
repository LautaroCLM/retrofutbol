import "server-only";

import { getServerEnv } from "@/lib/env/server";

export type PasswordSignIn =
  { ok: true; idToken: string } | { ok: false; reason: "invalid" | "rate_limited" | "unavailable" };

/**
 * Verifica email y contraseña contra Firebase Auth (API REST de Identity Toolkit) y devuelve un
 * ID token. Se hace desde el servidor para no cargar el SDK de cliente en el navegador.
 */
export async function signInWithPassword(email: string, password: string): Promise<PasswordSignIn> {
  const { FIREBASE_WEB_API_KEY } = getServerEnv();
  const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  // El emulador antepone su host a la ruta completa del servicio; el servicio real no la repite.
  const base = emulatorHost
    ? `http://${emulatorHost}/identitytoolkit.googleapis.com`
    : "https://identitytoolkit.googleapis.com";
  const url = `${base}/v1/accounts:signInWithPassword?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, reason: "unavailable" };
  }

  const body = (await response.json().catch(() => null)) as {
    idToken?: string;
    error?: { message?: string };
  } | null;

  if (response.ok && body?.idToken) return { ok: true, idToken: body.idToken };

  const code = body?.error?.message ?? "";
  if (code.startsWith("TOO_MANY_ATTEMPTS")) return { ok: false, reason: "rate_limited" };
  if (response.status >= 500) return { ok: false, reason: "unavailable" };
  // Email inexistente, contraseña incorrecta o cuenta deshabilitada: mismo resultado, a propósito.
  return { ok: false, reason: "invalid" };
}
