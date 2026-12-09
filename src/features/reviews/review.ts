import { z } from "zod";

/**
 * Reseñas de compradores verificados. Se dejan desde el link privado del pedido, solo cuando el
 * pedido está entregado, una por camiseta del pedido. Se publican solo si el negocio las aprueba.
 */

export const REVIEW_STATUSES = ["pending", "published", "hidden"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: "Para revisar",
  published: "Publicadas",
  hidden: "Ocultas",
};

export const COMMENT_MAX = 800;
export const REPLY_MAX = 600;

export const reviewInputSchema = z.object({
  rating: z.coerce
    .number({ error: "Elegí de 1 a 5 estrellas." })
    .int({ error: "Elegí de 1 a 5 estrellas." })
    .min(1, { error: "Elegí de 1 a 5 estrellas." })
    .max(5, { error: "Elegí de 1 a 5 estrellas." }),
  comment: z
    .string()
    .transform((s) =>
      s
        .replace(/\r\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
    )
    .pipe(z.string().max(COMMENT_MAX, { error: `Hasta ${COMMENT_MAX} caracteres.` })),
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;

export type Review = {
  id: string;
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  variantLabel: string | null;
  rating: number;
  comment: string;
  authorName: string;
  status: ReviewStatus;
  reply: string | null;
  createdAtMs: number | null;
  publishedAtMs: number | null;
};

/** La reseña de un pedido y una camiseta tiene id fijo: dejarla de nuevo la reemplaza. */
export function reviewId(orderId: string, productId: string): string {
  return `${orderId}_${productId}`;
}

/** Nombre público: el primer nombre y la inicial del apellido («Juan P.»). */
export function authorNameFrom(contactName: string): string {
  const parts = contactName.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "Cliente";
  const name = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  const last = parts.length > 1 ? parts.at(-1)!.charAt(0).toUpperCase() : null;
  return last ? `${name} ${last}.` : name;
}

/** Solo se opina sobre lo que ya llegó. */
export function canReview(orderStatus: string): boolean {
  return orderStatus === "delivered";
}

/**
 * Una reseña publicada queda fija para el cliente (si quiere cambiarla, escribe al negocio);
 * mientras está para revisar u oculta la puede corregir.
 */
export function canEdit(review: Pick<Review, "status"> | null): boolean {
  return review === null || review.status !== "published";
}

export type RatingSummary = { count: number; average: number };

export function summarize(reviews: Pick<Review, "rating">[]): RatingSummary {
  if (reviews.length === 0) return { count: 0, average: 0 };
  const sum = reviews.reduce((n, r) => n + r.rating, 0);
  return { count: reviews.length, average: Math.round((sum / reviews.length) * 10) / 10 };
}

/** «4,8» con coma decimal. */
export function formatAverage(average: number): string {
  return average.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
