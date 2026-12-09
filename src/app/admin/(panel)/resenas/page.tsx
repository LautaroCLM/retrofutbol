import Link from "next/link";

import { requireStaff } from "@/features/auth/staff";
import { formatWhen } from "@/features/orders/admin/date";
import { moderateReview } from "@/features/reviews/actions";
import { ReplyForm } from "@/features/reviews/components/reply-form";
import { Stars } from "@/features/reviews/components/stars";
import { countPendingReviews, listReviews } from "@/features/reviews/repository";
import {
  REVIEW_STATUS_LABELS,
  REVIEW_STATUSES,
  type ReviewStatus,
} from "@/features/reviews/review";
import { cx } from "@/lib/cx";

export const instant = false;

export const metadata = { title: "Reseñas" };

type Props = { searchParams: Promise<{ estado?: string }> };

const ACTIONS: Record<ReviewStatus, { status: ReviewStatus; label: string; primary?: boolean }[]> =
  {
    pending: [
      { status: "published", label: "Publicar", primary: true },
      { status: "hidden", label: "Ocultar" },
    ],
    published: [{ status: "hidden", label: "Ocultar" }],
    hidden: [{ status: "published", label: "Publicar", primary: true }],
  };

export default async function ResenasPage({ searchParams }: Props) {
  await requireStaff();
  const { estado } = await searchParams;
  const status = REVIEW_STATUSES.find((s) => s === estado) ?? "pending";
  const [reviews, pending] = await Promise.all([listReviews(status), countPendingReviews()]);

  const tab = (active: boolean) =>
    cx(
      "flex h-10 items-center rounded-chapa px-3 font-semibold no-underline",
      active ? "bg-selected text-cream-50" : "bg-cream-200 text-strong",
    );
  return (
    <>
      <h1 className="text-admin-h1 font-bold">Reseñas</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Opiniones de compradores verificados: se dejan desde el link del pedido cuando está
        entregado. Ninguna aparece en la tienda hasta que la publicás. Para pedirle una opinión a un
        cliente, usá «Pedir opinión por WhatsApp» en el pedido entregado.
      </p>
      <nav aria-label="Estado" className="mt-4 flex flex-wrap gap-1">
        {REVIEW_STATUSES.map((s) => (
          <Link
            key={s}
            href={s === "pending" ? "/admin/resenas" : `/admin/resenas?estado=${s}`}
            className={tab(s === status)}
            aria-current={s === status ? "page" : undefined}
          >
            {REVIEW_STATUS_LABELS[s]}
            {s === "pending" && pending ? ` (${pending})` : ""}
          </Link>
        ))}
      </nav>
      {reviews.length === 0 ? (
        <p className="mt-6 text-muted">
          {status === "pending" ? "No hay reseñas para revisar." : "No hay reseñas acá."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {reviews.map((r) => (
            <li key={r.id} className="grid gap-3 py-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars rating={r.rating} size="md" />
                <Link href={`/admin/productos/${r.productId}`} className="font-bold">
                  {r.productName}
                </Link>
                {r.variantLabel ? (
                  <span className="text-admin-small">Talle {r.variantLabel}</span>
                ) : null}
              </div>
              {r.comment ? (
                <p className="max-w-2xl whitespace-pre-line">{r.comment}</p>
              ) : (
                <p className="text-muted">Sin comentario, solo estrellas.</p>
              )}
              <p className="text-admin-small text-muted">
                {r.authorName} · pedido{" "}
                <Link href={`/admin/pedidos/${r.orderId}`}>{r.orderNumber}</Link> ·{" "}
                {formatWhen(r.createdAtMs)}
              </p>
              <div className="flex flex-wrap gap-2">
                {ACTIONS[r.status].map((a) => (
                  <form key={a.status} action={moderateReview}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value={a.status} />
                    <button
                      type="submit"
                      className={cx(
                        "h-10 rounded-chapa px-4 font-bold",
                        a.primary ? "bg-action text-cream-50" : "bg-cream-200",
                      )}
                    >
                      {a.label}
                    </button>
                  </form>
                ))}
              </div>
              <details open={Boolean(r.reply)}>
                <summary className="min-h-10 cursor-pointer py-2 font-semibold">
                  {r.reply ? "Tu respuesta" : "Responder"}
                </summary>
                <ReplyForm id={r.id} reply={r.reply} />
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
