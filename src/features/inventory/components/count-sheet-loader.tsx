"use client";

import dynamic from "next/dynamic";

import type { StockRow } from "../organize";

/** La planilla lee su borrador de este dispositivo: se arma solo en el navegador. */
const CountSheet = dynamic(() => import("./count-sheet").then((m) => m.CountSheet), {
  ssr: false,
  loading: () => <p className="mt-4 text-muted">Cargando la planilla…</p>,
});

export function CountSheetLoader({ rows }: { rows: StockRow[] }) {
  return <CountSheet rows={rows} />;
}
