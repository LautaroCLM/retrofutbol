import Image from "next/image";

import { IntroControl } from "./intro-control";
import {
  INTRO_KEY,
  INTRO_PAUSE_CSS,
  INTRO_PAUSE_ID,
  INTRO_PAUSE_MAX_MS,
  INTRO_START,
} from "./intro-keys";
import "./intro-screen.css";

/**
 * Pantalla de entrada: el logo aparece sobre negro, un destello recorre la insignia y una línea
 * fina marca la carga. Solo en la primera visita de la sesión; navegar o recargar no la repite.
 *
 * Viene en el HTML del servidor para tapar la tienda desde el primer instante. El script de
 * abajo corre antes de dibujar y solo agrega reglas en <head> (no toca nada que maneje React):
 * si ya se vio, la oculta; si se va a mostrar, anota la hora y pausa las animaciones de entrada
 * de la página. `IntroControl` la retira cuando la página terminó de cargar y suelta esas
 * animaciones en ese momento. Si el JavaScript no llega, el CSS la retira solo a los ~3 s.
 */
export function IntroScreen() {
  return (
    <>
      <script
        // Corre antes de dibujar: evita que la pantalla parpadee en las visitas siguientes.
        dangerouslySetInnerHTML={{
          __html: `(function(){var d=document,h=d.head;function css(t,id){var s=d.createElement("style");if(id)s.id=id;s.textContent=t;h.appendChild(s)}function mostrar(){window.${INTRO_START}=performance.now();css("${INTRO_PAUSE_CSS}","${INTRO_PAUSE_ID}");setTimeout(function(){var p=d.getElementById("${INTRO_PAUSE_ID}");p&&p.remove()},${INTRO_PAUSE_MAX_MS})}try{sessionStorage.getItem("${INTRO_KEY}")?css(".intro{display:none}"):mostrar()}catch(e){mostrar()}})()`,
        }}
      />
      <div className="intro" aria-hidden="true" data-intro-screen="">
        <div className="intro-escena">
          <div className="intro-logo">
            <Image src="/brand/logo.png" alt="" width={152} height={152} loading="eager" />
            <span className="intro-brillo" />
          </div>
          <p className="intro-nombre">Todo Retro Fútbol</p>
          <div className="intro-carga" />
        </div>
      </div>
      <IntroControl />
    </>
  );
}
