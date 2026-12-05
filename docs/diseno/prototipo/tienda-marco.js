/* Cartel (header) y pie compartidos por las páginas de la tienda del prototipo. */
const ic = (n) => `<svg class="ico" aria-hidden="true"><use href="iconos.svg#${n}"/></svg>`;
const PLACA = `<a class="placa" href="index.html"><span data-monograma></span><span>Todo Retro Fútbol</span></a>`;

const CARTEL = (actual) => `<div class="contenedor">${PLACA}
  <nav class="cartel-nav" aria-label="Principal">
    ${[["catalogo.html", "Catálogo"], ["catalogo.html#epocas", "Épocas"], ["index.html#como", "Cómo comprar"], ["#ayuda", "Ayuda"]]
      .map(([h, t]) => `<a href="${h}"${t === actual ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
  </nav>
  <div class="cartel-acciones">
    <a class="btn-icono" href="catalogo.html" aria-label="Buscar">${ic("buscar")}</a>
    <button class="btn-icono" data-abrir="bolsa" aria-label="Abrir la bolsa">${ic("bolsa")}<span class="contador" aria-hidden="true"></span></button>
    <button class="btn-icono solo-movil" aria-label="Menú">${ic("menu")}</button>
  </div></div>`;

const CARTEL_SIMPLE = `<div class="contenedor">${PLACA}
  <a class="volver" href="catalogo.html">${ic("chevron-izq")}Volver</a></div>`;

const PIE = `<div class="contenedor"><div class="pie-grilla">
  <div class="pie-marca">${PLACA.replace('class="placa"', 'class="placa" style="display:inline-flex"')}
    <p>Camisetas retro de clubes y selecciones. Te respondemos por WhatsApp.</p>
    <div class="redes"><a class="btn-icono" href="#" aria-label="WhatsApp">${ic("whatsapp")}</a><a class="btn-icono" href="#" aria-label="Instagram">${ic("instagram")}</a></div>
  </div>
  <div><h2>Ayuda</h2><ul><li><a href="#">Envíos y retiro</a></li><li><a href="#">Cambios y devoluciones</a></li><li><a href="#">Guía de talles</a></li><li><a href="#">Preguntas frecuentes</a></li></ul></div>
  <div><h2>Tu pedido</h2><ul><li><a href="confirmacion.html">Seguir mi pedido</a></li><li><a href="#">Formas de pago</a></li></ul></div>
  <div><h2>Legales</h2><ul><li><a href="#">Términos y condiciones</a></li><li><a href="#">Privacidad</a></li><li><a href="#">Defensa del consumidor</a></li></ul>
    <a class="arrepentimiento" href="#">Botón de arrepentimiento</a></div>
  </div>
  <p class="pie-legal nota-proto">Prototipo de diseño. Productos, precios, cantidades e ilustraciones son provisorios y no representan el catálogo real.</p></div>`;

(function montarMarco() {
  const cartel = document.querySelector("[data-cartel]");
  if (cartel) {
    cartel.className = "cartel sobre-tinta" + (cartel.dataset.cartel === "simple" ? " cartel-simple" : "");
    cartel.innerHTML = cartel.dataset.cartel === "simple" ? CARTEL_SIMPLE : CARTEL(cartel.dataset.cartel);
  }
  const pie = document.querySelector("[data-pie]");
  if (pie) { pie.className = "pie sobre-tinta"; pie.id = "ayuda"; pie.innerHTML = PIE; }
})();
