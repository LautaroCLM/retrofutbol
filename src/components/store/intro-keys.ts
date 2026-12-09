/** Marca de «ya se vio en esta visita» (sessionStorage). */
export const INTRO_KEY = "trf-intro-v1";
/** Momento en que la pantalla llegó al navegador. El script del HTML lo anota solo si se va a mostrar. */
export const INTRO_START = "__trfIntroDesde";
/**
 * Regla en <head> que congela las animaciones de entrada de la página (título, textos, foto)
 * mientras se ve la pantalla, para que arranquen recién cuando se va y no pasen escondidas.
 */
export const INTRO_PAUSE_ID = "trf-intro-pausa";
/** Lo que se pausa: las mismas clases de entrada de `src/styles/base.css`. */
export const INTRO_PAUSE_CSS =
  ".entrada,.entrada-foto,.entrada-tarjeta,.cascada>*{animation-play-state:paused}";
/** Red de seguridad: si el JavaScript de la página no llega, la pausa se suelta sola. */
export const INTRO_PAUSE_MAX_MS = 3200;
