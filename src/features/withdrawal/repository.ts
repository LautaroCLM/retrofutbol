import "server-only";

import { createHash } from "node:crypto";

import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import { generateWithdrawalCode } from "./code";
import type { WithdrawalInput } from "./schema";

const DAY = 86_400_000;
const HOUR = 3_600_000;
export const MAX_PER_EMAIL_PER_DAY = 3;
export const MAX_PER_IP_PER_HOUR = 5;

/** No se guarda la IP, solo una huella para limitar la frecuencia. */
export const hashIp = (ip: string) =>
  createHash("sha256").update(`trf-withdrawal:${ip}`).digest("hex").slice(0, 32);

export type CreateResult = { ok: true; code: string } | { ok: false; reason: "rate_limited" };

/**
 * Registra la solicitud y devuelve el código de trámite. Acepta cualquier número de pedido (no
 * revela cuáles existen) y deja anotado si coincide con uno real para que el equipo lo atienda.
 */
export async function createWithdrawal(
  input: WithdrawalInput,
  ipHash: string,
  now = Date.now(),
): Promise<CreateResult> {
  const col = adminDb().collection("withdrawalRequests");
  const [byEmail, byIp, order] = await Promise.all([
    col
      .where("email", "==", input.email)
      .where("createdAt", ">=", Timestamp.fromMillis(now - DAY))
      .count()
      .get(),
    col
      .where("ipHash", "==", ipHash)
      .where("createdAt", ">=", Timestamp.fromMillis(now - HOUR))
      .count()
      .get(),
    adminDb().collection("orders").where("number", "==", input.orderNumber).limit(1).get(),
  ]);
  if (byEmail.data().count >= MAX_PER_EMAIL_PER_DAY || byIp.data().count >= MAX_PER_IP_PER_HOUR) {
    return { ok: false, reason: "rate_limited" };
  }

  const code = generateWithdrawalCode();
  await col.doc(code).create({
    code,
    orderNumber: input.orderNumber,
    orderId: order.docs[0]?.id ?? null,
    orderFound: !order.empty,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    reason: input.reason,
    status: "pending",
    ipHash,
    createdAt: FieldValue.serverTimestamp(),
  });
  return { ok: true, code };
}
