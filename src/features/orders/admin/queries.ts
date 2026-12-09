import "server-only";

import type { DocumentData, QueryDocumentSnapshot } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";

import { ORDER_STATUSES, type OrderItem, type OrderStatus, type PaymentMethod } from "../types";

export type OrderRow = {
  id: string;
  number: string;
  status: OrderStatus;
  contactName: string;
  contactEmail: string;
  total: number;
  itemCount: number;
  paymentMethod: PaymentMethod;
  createdAtMs: number | null;
  expiresAtMs: number | null;
};

const ms = (v: unknown) => (v as { toMillis?: () => number } | null)?.toMillis?.() ?? null;

function toRow(doc: QueryDocumentSnapshot<DocumentData>): OrderRow {
  const d = doc.data();
  return {
    id: doc.id,
    number: String(d.number),
    status: d.status as OrderStatus,
    contactName: String(d.contactName),
    contactEmail: String(d.contactEmail),
    total: Number(d.total),
    itemCount: ((d.items ?? []) as OrderItem[]).reduce((n, i) => n + i.quantity, 0),
    paymentMethod: d.paymentMethod as PaymentMethod,
    createdAtMs: ms(d.createdAt),
    expiresAtMs: ms(d.expiresAt),
  };
}

const LIMIT = 100;
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Pedidos más nuevos primero, por estado y con búsqueda por número, nombre o email. La búsqueda
 * se hace en memoria sobre los últimos 200: alcanza para el volumen de esta tienda.
 */
export async function listOrders(status: OrderStatus | null, query: string): Promise<OrderRow[]> {
  const base = adminDb().collection("orders");
  const filtered = status ? base.where("status", "==", status) : base;
  const snap = await filtered
    .orderBy("createdAt", "desc")
    .limit(query ? 200 : LIMIT)
    .get();
  const rows = snap.docs.map(toRow);
  const q = normalize(query.trim());
  if (!q) return rows;
  return rows
    .filter((r) => normalize(`${r.number} ${r.contactName} ${r.contactEmail}`).includes(q))
    .slice(0, LIMIT);
}

/** Contador de cada pestaña, con agregación del servidor (no descarga los pedidos). */
export async function countOrdersByStatus(): Promise<Record<OrderStatus, number>> {
  const base = adminDb().collection("orders");
  const entries = await Promise.all(
    ORDER_STATUSES.map(async (s) => {
      const agg = await base.where("status", "==", s).count().get();
      return [s, agg.data().count] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<OrderStatus, number>;
}

export type HistoryEntry = {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  changedBy: string;
  atMs: number | null;
};

export type OrderDetail = OrderRow & {
  contactPhone: string;
  /** Token del link privado del pedido: para mandarle al cliente su página. */
  accessToken: string;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  shipping: { name: string; kind: "shipping" | "pickup"; etaText: string | null };
  address: Record<string, string> | null;
  customerNotes: string | null;
  internalNotes: string | null;
  carrier: string | null;
  trackingCode: string | null;
  trackingUrl: string | null;
  history: HistoryEntry[];
};

export async function getOrderDetail(id: string): Promise<OrderDetail | null> {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return null;
  const ref = adminDb().collection("orders").doc(id);
  const [snap, historySnap] = await Promise.all([
    ref.get(),
    ref.collection("statusHistory").orderBy("createdAt", "asc").get(),
  ]);
  if (!snap.exists) return null;
  const d = snap.data()!;
  return {
    ...toRow(snap as QueryDocumentSnapshot<DocumentData>),
    contactPhone: String(d.contactPhone ?? ""),
    accessToken: String(d.accessToken ?? ""),
    items: d.items as OrderItem[],
    subtotal: Number(d.subtotal),
    discountTotal: Number(d.discountTotal),
    shippingTotal: Number(d.shippingTotal),
    shipping: d.shippingSnapshot,
    address: d.shippingAddress ?? null,
    customerNotes: d.customerNotes ?? null,
    internalNotes: d.internalNotes ?? null,
    carrier: d.carrier ?? null,
    trackingCode: d.trackingCode ?? null,
    trackingUrl: d.trackingUrl ?? null,
    history: historySnap.docs.map((h) => ({
      id: h.id,
      fromStatus: h.get("fromStatus") ?? null,
      toStatus: h.get("toStatus"),
      note: h.get("note") ?? null,
      changedBy: String(h.get("changedBy")),
      atMs: ms(h.get("createdAt")),
    })),
  };
}
