"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useState } from "react";

import { normalize } from "@/features/storefront/filters";
import { cx } from "@/lib/cx";

import { applyCount, type CountFormState } from "../actions";
import { differences, encodeLine, parseCount, summarize, type CountLine } from "../count";
import { organizeStock, type StockRow } from "../organize";

const DRAFT_KEY = "trf-conteo-v1";
/** Un borrador más viejo que esto ya no sirve: el depósito cambió. */
const DRAFT_MAX_MS = 3 * 24 * 60 * 60 * 1000;

type Values = Record<string, string>;
const key = (productId: string, variantId: string) => `${productId}|${variantId}`;

function readDraft(): Values {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return {};
    const draft = JSON.parse(raw) as { at: number; values: Values };
    if (Date.now() - draft.at > DRAFT_MAX_MS) return {};
    return draft.values ?? {};
  } catch {
    return {};
  }
}

const initial: CountFormState = { done: false, error: null, applied: [], skipped: [] };

/**
 * Planilla de conteo: se recorre el depósito por ubicación y se anota cuánto hay de cada talle.
 * Lo que se deja vacío no se toca, así se puede contar un estante solo. El borrador queda en este
 * dispositivo hasta confirmar.
 */
export function CountSheet({ rows }: { rows: StockRow[] }) {
  const router = useRouter();
  // Se arma solo en el navegador (ver count-sheet-loader): el borrador se lee de entrada.
  const [values, setValues] = useState<Values>(readDraft);
  const [query, setQuery] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [state, action, pending] = useActionState(async (prev: CountFormState, form: FormData) => {
    const result = await applyCount(prev, form);
    if (result.done) {
      // Se olvida lo aplicado y lo que coincidía; queda solo lo que no se pudo corregir.
      const keep = new Set(result.skipped.map((l) => key(l.productId, l.variantId)));
      setValues((v) => Object.fromEntries(Object.entries(v).filter(([k]) => keep.has(k))));
      setReviewing(false);
      router.refresh();
    }
    return result;
  }, initial);

  useEffect(() => {
    if (Object.keys(values).length === 0) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, JSON.stringify({ at: Date.now(), values }));
  }, [values]);

  const names = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of rows)
      for (const v of r.variants) m.set(key(r.productId, v.id), `${r.name} · ${v.label}`);
    return m;
  }, [rows]);

  const lines: CountLine[] = rows.flatMap((r) =>
    r.variants.flatMap((v) => {
      const counted = parseCount(values[key(r.productId, v.id)] ?? "");
      return counted === null
        ? []
        : [{ productId: r.productId, variantId: v.id, expected: v.stock, counted }];
    }),
  );
  const totalSizes = rows.reduce((n, r) => n + r.variants.length, 0);
  const summary = summarize(lines);
  const diffs = differences(lines);

  const needle = normalize(query.trim());
  const visible = needle
    ? rows.filter((r) =>
        normalize(`${r.name} ${r.teamName ?? ""} ${r.location ?? ""}`).includes(needle),
      )
    : rows;
  const groups = organizeStock(visible, "ubicacion");

  const set = (k: string, value: string) =>
    setValues((v) => {
      const next = { ...v };
      if (value.trim() === "") delete next[k];
      else next[k] = value.replace(/\D/g, "").slice(0, 4);
      return next;
    });
  const matchAll = (r: StockRow) =>
    setValues((v) => ({
      ...v,
      ...Object.fromEntries(r.variants.map((x) => [key(r.productId, x.id), String(x.stock)])),
    }));

  return (
    <div className="mt-4 grid gap-4">
      {state.done ? (
        <div role="status" className="grid gap-2 rounded-etiqueta border border-border bg-tag p-4">
          <p className="font-bold">
            {state.applied.length === 0
              ? "No se corrigió ningún talle."
              : `${
                  state.applied.length === 1
                    ? "Se corrigió 1 talle."
                    : `Se corrigieron ${state.applied.length} talles.`
                } Quedó registrado en el historial como «Conteo físico».`}
          </p>
          {state.skipped.length ? (
            <>
              <p className="font-semibold text-danger">
                {state.skipped.length === 1
                  ? "1 talle no se corrigió:"
                  : `${state.skipped.length} talles no se corrigieron:`}
              </p>
              <ul className="grid list-disc gap-1 pl-5 text-admin-small">
                {state.skipped.map((l) => (
                  <li key={key(l.productId, l.variantId)}>
                    {names.get(key(l.productId, l.variantId)) ?? l.productId}: {l.message} Volvé a
                    contarlo.
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}

      {reviewing ? (
        <section aria-labelledby="revision" className="grid gap-3">
          <h2 id="revision" className="text-admin-h2 font-bold">
            Revisá las diferencias
          </h2>
          {diffs.length === 0 ? (
            <p>Todo lo que contaste coincide con el sistema. No hay nada para corregir.</p>
          ) : (
            <table className="num-tab w-full max-w-2xl border-collapse text-admin-small">
              <thead>
                <tr className="border-b border-border text-left">
                  <th scope="col" className="py-2 pr-3">
                    Camiseta y talle
                  </th>
                  <th scope="col" className="px-2 py-2 text-center">
                    Sistema
                  </th>
                  <th scope="col" className="px-2 py-2 text-center">
                    Contado
                  </th>
                  <th scope="col" className="px-2 py-2 text-center">
                    Diferencia
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {diffs.map((l) => {
                  const d = l.counted - l.expected;
                  return (
                    <tr key={key(l.productId, l.variantId)}>
                      <td className="py-2 pr-3">{names.get(key(l.productId, l.variantId))}</td>
                      <td className="px-2 py-2 text-center">{l.expected}</td>
                      <td className="px-2 py-2 text-center font-bold">{l.counted}</td>
                      <td
                        className={cx(
                          "px-2 py-2 text-center font-bold",
                          d < 0 ? "text-danger" : "text-success",
                        )}
                      >
                        {d > 0 ? `+${d}` : d}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <form action={action} className="flex flex-wrap gap-2">
            {diffs.map((l) => (
              <input
                key={key(l.productId, l.variantId)}
                type="hidden"
                name="linea"
                value={encodeLine(l)}
              />
            ))}
            {diffs.length ? (
              <button
                type="submit"
                disabled={pending}
                className="h-11 rounded-chapa bg-action px-4 font-bold text-cream-50 disabled:opacity-60"
              >
                {pending
                  ? "Corrigiendo…"
                  : `Confirmar y corregir ${diffs.length} ${diffs.length === 1 ? "talle" : "talles"}`}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setReviewing(false)}
              className="h-11 rounded-chapa bg-cream-200 px-4 font-semibold"
            >
              Seguir contando
            </button>
          </form>
          {state.error ? (
            <p role="alert" className="font-semibold text-danger">
              {state.error}
            </p>
          ) : null}
        </section>
      ) : (
        <>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar camiseta, equipo o ubicación"
            aria-label="Buscar camiseta, equipo o ubicación"
            className="h-[var(--field-height-admin)] w-full max-w-md rounded-chapa border border-border-control bg-tag px-3"
          />
          {groups.flatMap((g) => g.rows).length === 0 ? (
            <p className="text-muted">No hay camisetas para mostrar.</p>
          ) : null}
          {groups.map((g) => (
            <section key={g.label} aria-label={g.label ?? undefined} className="grid gap-2">
              <h2 className="rounded-chapa bg-cream-200 px-3 py-1.5 font-bold">{g.label}</h2>
              <ul className="divide-y divide-border">
                {g.rows.map((r) => (
                  <li key={r.productId} className="grid gap-2 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p>
                        <span className="font-semibold">{r.name}</span>
                        {r.teamName || r.seasonLabel ? (
                          <span className="text-admin-small text-muted">
                            {" "}
                            · {[r.teamName, r.seasonLabel].filter(Boolean).join(" · ")}
                          </span>
                        ) : null}
                      </p>
                      {r.variants.length ? (
                        <button
                          type="button"
                          onClick={() => matchAll(r)}
                          className="text-admin-small font-semibold underline"
                        >
                          Coincide todo
                        </button>
                      ) : null}
                    </div>
                    {r.variants.length === 0 ? (
                      <p className="text-admin-small text-muted">Sin talles activos.</p>
                    ) : (
                      <div className="flex flex-wrap gap-3">
                        {r.variants.map((v) => {
                          const k = key(r.productId, v.id);
                          const raw = values[k] ?? "";
                          const counted = parseCount(raw);
                          const d = counted === null ? null : counted - v.stock;
                          return (
                            <label key={v.id} className="grid w-20 gap-1 text-admin-small">
                              <span className="font-semibold">
                                {v.label}{" "}
                                <span className="font-normal text-muted">({v.stock})</span>
                              </span>
                              <input
                                inputMode="numeric"
                                value={raw}
                                onChange={(e) => set(k, e.target.value)}
                                aria-label={`${r.name}, talle ${v.label}: cuántas hay (el sistema tiene ${v.stock})`}
                                className={cx(
                                  "num-tab h-11 w-full rounded-chapa border bg-tag px-2 text-center text-admin-body",
                                  d === null
                                    ? "border-border-control"
                                    : d === 0
                                      ? "border-2 border-success"
                                      : "border-2 border-warning",
                                )}
                              />
                              <span
                                aria-live="polite"
                                className={cx(
                                  "num-tab h-4 font-semibold",
                                  d === null
                                    ? ""
                                    : d === 0
                                      ? "text-success"
                                      : d < 0
                                        ? "text-danger"
                                        : "text-warning",
                                )}
                              >
                                {d === null
                                  ? ""
                                  : d === 0
                                    ? "Coincide"
                                    : d > 0
                                      ? `Sobra ${d}`
                                      : `Falta ${-d}`}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="sticky bottom-[4.25rem] z-[1] flex flex-wrap items-center justify-between gap-3 rounded-etiqueta border border-border bg-tag p-3 shadow-lg lg:bottom-4">
            <p className="num-tab text-admin-small">
              <strong>
                {summary.counted} de {totalSizes}
              </strong>{" "}
              talles contados · {summary.matching} coinciden
              {summary.missing ? ` · faltan ${summary.missing}` : ""}
              {summary.surplus ? ` · sobran ${summary.surplus}` : ""}
            </p>
            <div className="flex gap-2">
              {summary.counted ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("¿Borrar todo lo contado y empezar de nuevo?")) setValues({});
                  }}
                  className="h-10 rounded-chapa bg-cream-200 px-3 font-semibold"
                >
                  Empezar de nuevo
                </button>
              ) : null}
              <button
                type="button"
                disabled={summary.counted === 0}
                onClick={() => setReviewing(true)}
                className="h-10 rounded-chapa bg-action px-4 font-bold text-cream-50 disabled:opacity-50"
              >
                Revisar diferencias
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
