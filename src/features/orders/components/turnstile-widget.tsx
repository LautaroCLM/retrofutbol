"use client";

import { useEffect, useRef } from "react";

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function loadScript(): Promise<Turnstile> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    const script =
      existing ?? Object.assign(document.createElement("script"), { src: SRC, async: true });
    script.addEventListener("load", () =>
      window.turnstile ? resolve(window.turnstile) : reject(),
    );
    script.addEventListener("error", () => reject());
    if (!existing) document.head.appendChild(script);
  });
}

/**
 * Casilla anti-bots de Cloudflare. Pone el token en el campo `cf-turnstile-response` del formulario.
 * El token vale una sola vez: `resetSignal` lo renueva después de cada envío.
 */
export function TurnstileWidget({
  siteKey,
  resetSignal,
}: {
  siteKey: string;
  resetSignal: unknown;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadScript()
      .then((turnstile) => {
        if (cancelled || !box.current || widget.current) return;
        widget.current = turnstile.render(box.current, {
          sitekey: siteKey,
          language: "es",
          theme: "light",
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (widget.current) window.turnstile?.reset(widget.current);
  }, [resetSignal]);

  return <div ref={box} className="min-h-[65px]" />;
}
