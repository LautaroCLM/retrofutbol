import "server-only";

import { getPublicEnv } from "@/lib/env/public";

import { sendEmail } from "./send-email";
import { statusUpdateEmail, type NotifiableStatus } from "./status-update";

type Input = {
  status: NotifiableStatus;
  to: string;
  name: string;
  number: string;
  token: string;
  carrier: string | null;
  trackingCode: string | null;
};

/** Avisa el cambio de estado. Nunca lanza: el cambio ya quedó guardado. */
export async function notifyStatus({ to, token, ...data }: Input) {
  const link = `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/pedido/${token}`;
  const result = await sendEmail({
    to,
    ...statusUpdateEmail({ ...data, link }),
    idempotencyKey: `order-status/${data.number}/${data.status}`,
  });
  if (result === "failed") console.error(`No se pudo avisar el estado del pedido ${data.number}.`);
}
