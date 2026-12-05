"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { SizeSelector, type SizeOption } from "@/components/ui/size-selector";

const SIZES: SizeOption[] = [
  { label: "S", stock: 3 },
  { label: "M", stock: 2 },
  { label: "L", stock: 1 },
  { label: "XL", stock: 0 },
];

/** Demo interactiva: talle sin elegir avisa en lugar de deshabilitar el botón (decisión de la revisión 2.5). */
export function SizeDemo({ compact }: { compact?: boolean }) {
  const [size, setSize] = useState<string | null>(null);
  const [warn, setWarn] = useState(false);
  return (
    <div className="grid gap-3">
      <SizeSelector
        sizes={SIZES}
        value={size}
        onChange={(s) => (setSize(s), setWarn(false))}
        compact={compact}
      />
      {compact ? null : (
        <>
          <p role="status" className="text-sm font-bold text-danger empty:hidden">
            {warn ? "Elegí un talle para agregarla." : ""}
          </p>
          <Button full onClick={() => setWarn(!size)}>
            Agregar a la bolsa
          </Button>
        </>
      )}
    </div>
  );
}
