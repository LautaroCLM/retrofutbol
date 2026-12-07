"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { requireStaff } from "@/features/auth/staff";
import { CATALOG_TAG } from "@/features/storefront/catalog-tag";
import { adminDb } from "@/lib/firebase/admin";

import { transitionOrder } from "../transition-order";
import { ORDER_STATUSES } from "../types";

export type OrderActionState = { error: string | null; done: boolean };

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Máximo ${max} caracteres.` })
    .transform((v) => v || null);

const transitionSchema = z.object({
  orderId: z.string().min(1),
  to: z.enum(ORDER_STATUSES),
  note: optional(500),
  carrier: optional(80),
  trackingCode: optional(80),
  trackingUrl: optional(300).refine((v) => v === null || /^https?:\/\//i.test(v), {
    error: "El link de seguimiento tiene que empezar con http:// o https://.",
  }),
});

const read = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

/** Cambia el estado de un pedido. Valida el paso en el servidor; el panel solo ofrece los válidos. */
export async function changeOrderStatus(
  _prev: OrderActionState,
  form: FormData,
): Promise<OrderActionState> {
  const staff = await requireStaff();
  const parsed = transitionSchema.safeParse({
    orderId: read(form, "orderId"),
    to: read(form, "to"),
    note: read(form, "note"),
    carrier: read(form, "carrier"),
    trackingCode: read(form, "trackingCode"),
    trackingUrl: read(form, "trackingUrl"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos.", done: false };
  }
  const { orderId, to, note, carrier, trackingCode, trackingUrl } = parsed.data;
  let result;
  try {
    result = await transitionOrder({
      orderId,
      to,
      by: staff.userId,
      note,
      tracking: { carrier, trackingCode, trackingUrl },
    });
  } catch (error) {
    console.error("changeOrderStatus", error instanceof Error ? error.message : "error");
    return { error: "No pudimos cambiar el estado. Probá de nuevo.", done: false };
  }
  if (!result.ok) return { error: result.error, done: false };
  if (to === "cancelled") updateTag(CATALOG_TAG); // volvió stock a la tienda
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${orderId}`);
  return { error: null, done: true };
}

/** Nota interna: solo la ve el equipo. */
export async function saveInternalNotes(
  _prev: OrderActionState,
  form: FormData,
): Promise<OrderActionState> {
  await requireStaff();
  const orderId = read(form, "orderId");
  const parsed = optional(2000).safeParse(read(form, "internalNotes"));
  if (!orderId || !parsed.success) return { error: "La nota es demasiado larga.", done: false };
  try {
    await adminDb().collection("orders").doc(orderId).update({ internalNotes: parsed.data });
  } catch {
    return { error: "No pudimos guardar la nota.", done: false };
  }
  revalidatePath(`/admin/pedidos/${orderId}`);
  return { error: null, done: true };
}
