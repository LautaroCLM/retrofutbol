import "server-only";

import { getPublicEnv } from "@/lib/env/public";

import { orderLinkEmail } from "./order-link";
import { sendEmail } from "./send-email";

type Input = { to: string; name: string; number: string; token: string };

/** Nunca lanza. Si falla, solo se registra el número de pedido (nunca el email ni el link). */
export async function notifyOrderLink({ to, token, ...data }: Input) {
  const link = `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/pedido/${token}`;
  const result = await sendEmail({
    to,
    ...orderLinkEmail({ ...data, link }),
    // Cada pedido de reenvío es un aviso nuevo.
    idempotencyKey: `order-link/${data.number}/${Date.now()}`,
  });
  if (result === "failed") console.error(`No se pudo reenviar el link del pedido ${data.number}.`);
}
