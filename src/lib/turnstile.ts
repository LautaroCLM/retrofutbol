import "server-only";

import { getServerEnv } from "@/lib/env/server";

export type TurnstileResult =
  { ok: true } | { ok: false; reason: "failed" | "unavailable" | "misconfigured" };

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verifica en el servidor el token que Turnstile le dio al navegador. El token vale una sola vez.
 * Sin clave secreta: en desarrollo se omite; en producción se rechaza (falla cerrado), porque
 * dejar el checkout sin anti-bots por un olvido de configuración sería peor que no vender.
 */
export async function verifyTurnstile(
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<TurnstileResult> {
  const { TURNSTILE_SECRET_KEY: secret } = getServerEnv();
  if (!secret) {
    return process.env.NODE_ENV === "production"
      ? { ok: false, reason: "misconfigured" }
      : { ok: true };
  }
  if (!token || token.length > 2048) return { ok: false, reason: "failed" };

  try {
    const response = await fetcher(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { ok: false, reason: "unavailable" };
    const data = (await response.json()) as { success?: boolean };
    return data.success === true ? { ok: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
