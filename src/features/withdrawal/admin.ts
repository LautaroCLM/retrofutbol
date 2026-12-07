import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

export type WithdrawalRow = {
  code: string;
  orderNumber: string;
  orderId: string | null;
  orderFound: boolean;
  fullName: string;
  email: string;
  phone: string | null;
  reason: string | null;
  status: "pending" | "handled";
  createdAtMs: number | null;
};

export async function listWithdrawals(): Promise<WithdrawalRow[]> {
  const snap = await adminDb()
    .collection("withdrawalRequests")
    .orderBy("createdAt", "desc")
    .limit(100)
    .get();
  return snap.docs.map((d) => ({
    code: d.id,
    orderNumber: String(d.get("orderNumber")),
    orderId: d.get("orderId") ?? null,
    orderFound: d.get("orderFound") === true,
    fullName: String(d.get("fullName")),
    email: String(d.get("email")),
    phone: d.get("phone") ?? null,
    reason: d.get("reason") ?? null,
    status: d.get("status") === "handled" ? "handled" : "pending",
    createdAtMs: d.get("createdAt")?.toMillis?.() ?? null,
  }));
}

export async function countPendingWithdrawals(): Promise<number> {
  const agg = await adminDb()
    .collection("withdrawalRequests")
    .where("status", "==", "pending")
    .count()
    .get();
  return agg.data().count;
}

export async function markHandled(code: string, by: string) {
  await adminDb()
    .collection("withdrawalRequests")
    .doc(code)
    .update({ status: "handled", handledBy: by, handledAt: FieldValue.serverTimestamp() });
}
