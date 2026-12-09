"use server";

import { revalidatePath, updateTag } from "next/cache";

import { requireStaff } from "@/features/auth/staff";
import { getOrderByToken } from "@/features/orders/queries";

import { REVIEWS_TAG } from "./catalog-tag";
import { saveReview, setReviewReply, setReviewStatus } from "./repository";
import {
  authorNameFrom,
  canReview,
  REPLY_MAX,
  REVIEW_STATUSES,
  reviewInputSchema,
  type ReviewStatus,
} from "./review";

export type ReviewFormState = {
  error: string | null;
  fieldErrors: Partial<Record<"rating" | "comment", string>>;
  saved: boolean;
};

const ID = /^[a-z0-9-]{1,130}$/;

/**
 * El cliente deja o corrige su opinión desde el link privado del pedido. El link es la prueba de
 * compra: no hace falta cuenta. Queda para revisar hasta que el negocio la apruebe.
 */
export async function submitReview(
  token: string,
  productId: string,
  _prev: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const fail = (error: string): ReviewFormState => ({ error, fieldErrors: {}, saved: false });
  if (!ID.test(productId)) return fail("Camiseta inválida.");
  const order = await getOrderByToken(token);
  if (!order) return fail("No encontramos tu pedido.");
  if (!canReview(order.status)) return fail("Vas a poder opinar cuando recibas tu pedido.");
  const item = order.items.find((i) => i.productId === productId);
  if (!item) return fail("Esa camiseta no es parte de tu pedido.");

  const parsed = reviewInputSchema.safeParse({
    rating: formData.get("rating") ?? "",
    comment: String(formData.get("comment") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: ReviewFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === "rating" || key === "comment") && !fieldErrors[key])
        fieldErrors[key] = issue.message;
    }
    return { error: null, fieldErrors, saved: false };
  }

  const result = await saveReview(
    {
      orderId: order.id,
      orderNumber: order.number,
      productId,
      productName: item.productName,
      variantLabel: item.variantLabel || null,
      authorName: authorNameFrom(order.contactName),
    },
    parsed.data,
  );
  if (result === "locked")
    return fail("Tu opinión ya está publicada. Si querés cambiarla, escribinos.");
  revalidatePath("/admin/resenas");
  return { error: null, fieldErrors: {}, saved: true };
}

/** Publicar u ocultar una reseña desde el panel. */
export async function moderateReview(formData: FormData) {
  const staff = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ReviewStatus;
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(id) || !REVIEW_STATUSES.includes(status)) return;
  await setReviewStatus(id, status, staff.userId);
  revalidatePath("/admin/resenas");
  updateTag(REVIEWS_TAG);
}

export type ReplyFormState = { error: string | null; saved: boolean };

/** Respuesta pública del negocio debajo de la reseña. Vacía la borra. */
export async function replyReview(
  id: string,
  _prev: ReplyFormState,
  formData: FormData,
): Promise<ReplyFormState> {
  const staff = await requireStaff();
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(id)) return { error: "Reseña inválida.", saved: false };
  const reply = String(formData.get("reply") ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (reply.length > REPLY_MAX) return { error: `Hasta ${REPLY_MAX} caracteres.`, saved: false };
  try {
    await setReviewReply(id, reply || null, staff.userId);
  } catch {
    return { error: "No se pudo guardar. Probá de nuevo.", saved: false };
  }
  revalidatePath("/admin/resenas");
  updateTag(REVIEWS_TAG);
  return { error: null, saved: true };
}
