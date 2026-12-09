import type { OrderItem } from "@/features/orders/types";

import { canEdit, type Review } from "../review";
import { ReviewForm } from "./review-form";
import { Stars } from "./stars";

/**
 * «¿Qué te pareció?» en el pedido entregado: una opinión por camiseta (si compró dos talles de la
 * misma, es una sola). Se publica como nombre e inicial del apellido.
 */
export function OrderReviews({
  token,
  items,
  reviews,
  authorName,
}: {
  token: string;
  items: OrderItem[];
  reviews: Review[];
  authorName: string;
}) {
  const products = [...new Map(items.map((i) => [i.productId, i])).values()];
  const byProduct = new Map(reviews.map((r) => [r.productId, r]));
  return (
    <section
      id="opinion"
      aria-labelledby="opinion-titulo"
      className="grid scroll-mt-24 gap-4 rounded-etiqueta border border-border-subtle bg-tag p-5"
    >
      <div className="grid gap-1">
        <h2 id="opinion-titulo" className="display text-display-xs">
          ¿Qué te pareció?
        </h2>
        <p className="text-sm text-muted">
          Tu opinión ayuda a otros hinchas a elegir. Se publica como «{authorName}», con la marca de
          compra verificada, después de que la revisemos.
        </p>
      </div>
      <ul className="grid gap-6">
        {products.map((item) => {
          const review = byProduct.get(item.productId) ?? null;
          return (
            <li
              key={item.productId}
              className="grid gap-3 border-t border-border-subtle pt-4 first:border-0 first:pt-0"
            >
              <p className="font-bold">{item.productName}</p>
              {canEdit(review) ? (
                <>
                  {review?.status === "pending" ? (
                    <p className="text-sm text-muted">
                      Ya recibimos tu opinión y la estamos revisando. Si querés, podés corregirla.
                    </p>
                  ) : null}
                  <ReviewForm
                    token={token}
                    productId={item.productId}
                    productName={item.productName}
                    initial={review ? { rating: review.rating, comment: review.comment } : null}
                  />
                </>
              ) : (
                <div className="grid gap-1">
                  <Stars rating={review!.rating} />
                  {review!.comment ? (
                    <p className="whitespace-pre-line">{review!.comment}</p>
                  ) : null}
                  <p className="text-sm font-semibold text-success">
                    Publicada en la tienda. ¡Gracias!
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
