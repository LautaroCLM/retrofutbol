import "server-only";

import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import type { LookupInput } from "./schema";

const HOUR = 3_600_000;
export const MAX_PER_EMAIL_PER_HOUR = 3;
export const MAX_PER_IP_PER_HOUR = 8;

export type LookupResult =
  | { status: "limited" }
  | { status: "done"; match: { number: string; name: string; token: string } | null };

/**
 * Busca el pedido por número + email. Cada intento cuenta para el límite (acierte o no) y el
 * resultado hacia afuera es siempre el mismo: así nadie puede averiguar qué pedidos o emails existen.
 */
export async function findOrderForLink(
  input: LookupInput,
  ipHash: string,
  now = Date.now(),
): Promise<LookupResult> {
  const db = adminDb();
  const log = db.collection("orderLinkRequests");
  const since = Timestamp.fromMillis(now - HOUR);
  const [byEmail, byIp] = await Promise.all([
    log.where("email", "==", input.email).where("createdAt", ">=", since).count().get(),
    log.where("ipHash", "==", ipHash).where("createdAt", ">=", since).count().get(),
  ]);
  if (byEmail.data().count >= MAX_PER_EMAIL_PER_HOUR || byIp.data().count >= MAX_PER_IP_PER_HOUR) {
    return { status: "limited" };
  }
  await log.add({ email: input.email, ipHash, createdAt: FieldValue.serverTimestamp() });

  const snap = await db
    .collection("orders")
    .where("number", "==", input.orderNumber)
    .limit(1)
    .get();
  const order = snap.docs[0];
  if (!order || String(order.get("contactEmail")).toLowerCase() !== input.email) {
    return { status: "done", match: null };
  }
  return {
    status: "done",
    match: {
      number: input.orderNumber,
      name: String(order.get("contactName")),
      token: String(order.get("accessToken")),
    },
  };
}
