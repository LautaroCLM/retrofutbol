import "server-only";

import { getServerEnv } from "@/lib/env/server";

export type EmailResult = "sent" | "skipped" | "failed";

type Email = { to: string; subject: string; html: string; text: string; idempotencyKey: string };

/**
 * Envía un email con Resend (API REST, sin dependencias). Sin `RESEND_API_KEY` o sin `EMAIL_FROM`
 * NO envía nada y lo informa como "skipped": no se simula un envío. Un fallo nunca debe romper el pedido.
 */
export async function sendEmail(email: Email, fetcher: typeof fetch = fetch): Promise<EmailResult> {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = getServerEnv();
  if (!key || !from) return "skipped";
  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Evita enviar dos veces el mismo aviso si se reintenta.
        "Idempotency-Key": email.idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
