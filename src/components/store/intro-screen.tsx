import Image from "next/image";

import { IntroControl } from "./intro-control";
import { INTRO_KEY, INTRO_START } from "./intro-keys";
import "./intro-screen.css";

/**
 * Pantalla de entrada: el logo aparece sobre negro, un destello recorre la insignia y una línea
 * fina marca la carga. Solo en la primera visita de la sesión; navegar o recargar no la repite.
 *
 * Viene en el HTML del servidor para tapar la tienda desde el primer instante. El script de
 * abajo la oculta antes de dibujarse si ya se vio (con una regla en <head>: no toca nada que
 * maneje React), e `IntroControl` la retira cuando la página
 * terminó de cargar. Si el JavaScript no llega, el CSS la retira solo a los ~3 s.
 */
export function IntroScreen() {
  return (
    <>
      <script
        // Corre antes de dibujar: evita que la pantalla parpadee en las visitas siguientes.
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${INTRO_KEY}")){var s=document.createElement("style");s.textContent=".intro{display:none}";document.head.appendChild(s)}else window.${INTRO_START}=performance.now()}catch(e){window.${INTRO_START}=performance.now()}`,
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
