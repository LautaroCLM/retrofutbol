import { Stars } from "./stars";
import type { PublicReview } from "../repository";
import { formatAverage, summarize } from "../review";

const month = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "America/Argentina/Buenos_Aires",
});

/** Promedio corto junto al título: lleva a las opiniones. */
export function RatingLink({ reviews }: { reviews: PublicReview[] }) {
  const { count, average } = summarize(reviews);
  if (count === 0) return null;
  return (
    <a href="#opiniones" className="mt-2 inline-flex items-center gap-2 text-sm no-underline">
      <Stars rating={average} />
      <span className="font-semibold">{formatAverage(average)}</span>
      <span className="text-muted underline">
        {count} {count === 1 ? "opinión" : "opiniones"}
      </span>
    </a>
  );
}

/** Opiniones de quienes la compraron. Sin reseñas, la sección no aparece. */
export function ProductReviews({ reviews }: { reviews: PublicReview[] }) {
  const { count, average } = summarize(reviews);
  if (count === 0) return null;
  return (
    <section
      id="opiniones"
      className="mt-12 max-w-2xl scroll-mt-24"
      aria-labelledby="opiniones-titulo"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="opiniones-titulo" className="display text-display-sm">
          Opiniones
        </h2>
        <p className="flex items-center gap-2">
          <Stars rating={average} size="md" />
          <span className="font-bold">{formatAverage(average)}</span>
          <span className="text-muted">
            · {count} {count === 1 ? "opinión" : "opiniones"}
          </span>
        </p>
      </div>
      <ul className="mt-3 divide-y divide-border-subtle border-t border-border-subtle">
        {reviews.map((r) => (
          <li key={r.id} className="grid gap-2 py-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars rating={r.rating} />
              <span className="font-bold">{r.authorName}</span>
              <span className="rounded-chapa bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                Compra verificada
              </span>
            </div>
            {r.comment ? <p className="whitespace-pre-line">{r.comment}</p> : null}
            <p className="text-sm text-muted">
              {[
                r.variantLabel ? `Talle ${r.variantLabel}` : null,
                r.publishedAtMs ? month.format(r.publishedAtMs) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {r.reply ? (
              <div className="mt-1 border-l-2 border-border pl-3">
                <p className="text-sm font-bold">Respuesta de Todo Retro Fútbol</p>
                <p className="text-sm whitespace-pre-line">{r.reply}</p>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
