import "server-only";

import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { cacheLife, cacheTag } from "next/cache";

import { adminDb } from "@/lib/firebase/admin";

import { REVIEWS_TAG } from "./catalog-tag";
import { reviewId, type Review, type ReviewInput, type ReviewStatus } from "./review";

/**
 * Las reseñas viven en `reviews`, que las reglas de Firestore no abren: todo pasa por el servidor.
 * La tienda solo recibe las publicadas, sin datos del pedido.
 */
const reviews = () => adminDb().collection("reviews");

function toReview(d: DocumentSnapshot): Review {
  return {
    id: d.id,
    orderId: String(d.get("orderId")),
    orderNumber: String(d.get("orderNumber") ?? ""),
    productId: String(d.get("productId")),
    productName: String(d.get("productName") ?? ""),
    variantLabel: (d.get("variantLabel") as string | null) ?? null,
    rating: Number(d.get("rating")),
    comment: String(d.get("comment") ?? ""),
    authorName: String(d.get("authorName") ?? "Cliente"),
    status: d.get("status") as ReviewStatus,
    reply: (d.get("reply") as string | null) ?? null,
    createdAtMs: d.get("createdAt")?.toMillis?.() ?? null,
    publishedAtMs: d.get("publishedAt")?.toMillis?.() ?? null,
  };
}

const newestFirst = (a: Review, b: Review) =>
  (b.publishedAtMs ?? b.createdAtMs ?? 0) - (a.publishedAtMs ?? a.createdAtMs ?? 0);

/** Lo que la tienda muestra de una reseña: nada del pedido. */
export type PublicReview = Pick<
  Review,
  "id" | "rating" | "comment" | "authorName" | "reply" | "variantLabel" | "publishedAtMs"
>;

/**
 * Todas las publicadas, por producto. Con un catálogo chico es más simple traerlas juntas y
 * cachearlas que consultar por producto (no hace falta índice compuesto).
 */
export async function getPublishedReviews(): Promise<Record<string, PublicReview[]>> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const snap = await reviews().where("status", "==", "published").get();
  const byProduct: Record<string, PublicReview[]> = {};
  for (const r of snap.docs.map(toReview).sort(newestFirst)) {
    (byProduct[r.productId] ??= []).push({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      authorName: r.authorName,
      reply: r.reply,
      variantLabel: r.variantLabel,
      publishedAtMs: r.publishedAtMs,
    });
  }
  return byProduct;
}

export async function getOrderReviews(orderId: string): Promise<Review[]> {
  const snap = await reviews().where("orderId", "==", orderId).get();
  return snap.docs.map(toReview);
}

export async function listReviews(status: ReviewStatus): Promise<Review[]> {
  const snap = await reviews().where("status", "==", status).limit(300).get();
  return snap.docs.map(toReview).sort(newestFirst);
}

export async function countPendingReviews(): Promise<number> {
  const agg = await reviews().where("status", "==", "pending").count().get();
  return agg.data().count;
}

type Author = {
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  variantLabel: string | null;
  authorName: string;
};

export type SaveResult = "saved" | "locked";

/** Crea o corrige la reseña de un pedido y una camiseta. Una publicada ya no se toca. */
export async function saveReview(author: Author, input: ReviewInput): Promise<SaveResult> {
  const ref = reviews().doc(reviewId(author.orderId, author.productId));
  return adminDb().runTransaction(async (tx): Promise<SaveResult> => {
    const snap = await tx.get(ref);
    if (snap.exists && snap.get("status") === "published") return "locked";
    tx.set(
      ref,
      {
        ...author,
        rating: input.rating,
        comment: input.comment,
        status: "pending",
        reply: snap.exists ? (snap.get("reply") ?? null) : null,
        publishedAt: null,
        createdAt: snap.exists ? snap.get("createdAt") : FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: false },
    );
    return "saved";
  });
}

export async function setReviewStatus(id: string, status: ReviewStatus, by: string) {
  await reviews()
    .doc(id)
    .update({
      status,
      publishedAt: status === "published" ? FieldValue.serverTimestamp() : null,
      moderatedBy: by,
      updatedAt: FieldValue.serverTimestamp(),
    });
}

export async function setReviewReply(id: string, reply: string | null, by: string) {
  await reviews().doc(id).update({ reply, repliedBy: by, updatedAt: FieldValue.serverTimestamp() });
}
