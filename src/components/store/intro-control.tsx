"use client";

import { useEffect } from "react";

import { INTRO_KEY, INTRO_PAUSE_ID, INTRO_START } from "./intro-keys";

/** Desde que aparece: mínimo para que la animación se lea, máximo para no hacer esperar. */
const MIN_MS = 1200;
const MIN_REDUCED_MS = 500;
const MAX_MS = 2400;
const EXIT_MS = 450;

const pageLoaded = () =>
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise<void>((resolve) =>
        window.addEventListener("load", () => resolve(), { once: true }),
      );

/** Retira la pantalla de entrada cuando la tienda está lista (fuentes y página cargadas). */
export function IntroControl() {
  useEffect(() => {
    const html = document.documentElement;
    const start = (window as unknown as Record<string, number | undefined>)[INTRO_START];
    // Ya se vio en esta visita (el script del HTML no anotó la hora) o ya terminó.
    if (start === undefined || html.dataset.intro) {
      html.dataset.intro ??= "visto";
      return;
    }
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // Sin almacenamiento (algunas ventanas privadas): se muestra igual.
    }

    let cancelled = false;
    let exitTimer: number | undefined;
    const close = () => {
      if (cancelled || html.dataset.intro) return;
      html.dataset.intro = "saliendo";
      // Mientras la pantalla se desvanece, arrancan las animaciones de entrada de la página.
      document.getElementById(INTRO_PAUSE_ID)?.remove();
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
      exitTimer = window.setTimeout(() => (html.dataset.intro = "visto"), EXIT_MS);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = (ms: number) => Math.max(0, start + ms - performance.now());
    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
    void Promise.race([
      Promise.all([
        document.fonts.ready,
        pageLoaded(),
        wait(left(reduced ? MIN_REDUCED_MS : MIN_MS)),
      ]),
      wait(left(MAX_MS)),
    ]).then(close);

    // Tocar, hacer clic o apretar una tecla la saltea.
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
      window.clearTimeout(exitTimer);
    };
  }, []);
  return null;
}
