import "server-only";

import { sendEmail } from "./send-email";
import { withdrawalReceivedEmail } from "./withdrawal-received";

type Input = { to: string; name: string; orderNumber: string; code: string };

/** Envía la constancia. Nunca lanza: la solicitud ya quedó registrada. */
export async function notifyWithdrawalReceived({ to, ...data }: Input) {
  const result = await sendEmail({
    to,
    ...withdrawalReceivedEmail(data),
    idempotencyKey: `withdrawal/${data.code}`,
  });
  if (result === "failed") console.error(`No se pudo enviar la constancia ${data.code}.`);
}
