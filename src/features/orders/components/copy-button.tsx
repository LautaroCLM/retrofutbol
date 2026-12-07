"use client";

import { useState } from "react";

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="min-h-11 rounded-chapa bg-tag px-3 text-sm font-bold shadow-[inset_0_0_0_2px_var(--border-strong)]"
      aria-label={`Copiar ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? "Copiado" : "Copiar"}
      <span className="sr-only" role="status">
        {copied ? ` ${label} copiado` : ""}
      </span>
    </button>
  );
}
