import "server-only";

import { getPublicEnv } from "@/lib/env/public";

import type { PaymentMethod } from "@/features/orders/types";

import { orderReceivedEmail } from "./order-received";
import { sendEmail } from "./send-email";

type Input = {
  to: string;
  name: string;
  number: string;
  token: string;
  total: number;
  paymentMethod: PaymentMethod;
  expiresAtMs: number | null;
};

/** Avisa al cliente que recibimos su pedido. Nunca lanza: el pedido ya está creado. */
export async function notifyOrderCreated(input: Input) {
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const email = orderReceivedEmail({
    name: input.name,
    number: input.number,
    total: input.total,
    paymentMethod: input.paymentMethod,
    link: `${site}/pedido/${input.token}`,
    expiresAtMs: input.expiresAtMs,
  });
  const result = await sendEmail({
    to: input.to,
    ...email,
    idempotencyKey: `order-received/${input.number}`,
  });
  // Solo el número de pedido en el registro: nunca el email ni el link secreto.
  if (result === "failed") console.error(`No se pudo enviar el email del pedido ${input.number}.`);
}
