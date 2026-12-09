"use client";

/** Imprimir la grilla (el panel esconde su menú en papel) y bajarla como planilla para Excel. */
export function StockTools({ csv, filename = "stock" }: { csv: string; filename?: string }) {
  const download = () => {
    // El BOM le avisa a Excel que el archivo es UTF-8, así lee bien las tildes y la ñ.
    const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const button =
    "flex h-10 items-center rounded-chapa border border-border-control bg-tag px-3 font-semibold";
  return (
    <div className="flex gap-2 print:hidden">
      <button type="button" onClick={() => window.print()} className={button}>
        Imprimir
      </button>
      <button type="button" onClick={download} className={button}>
        Descargar Excel
      </button>
    </div>
  );
}
