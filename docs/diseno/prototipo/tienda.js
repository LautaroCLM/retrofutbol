/* Interacciones de la tienda en el prototipo: bolsa, hojas laterales, galería, barra de compra y copiar.
   La bolsa es ilustrativa: no hay stock real ni pagos. */

const BOLSA = [
  { kit: "boca", nombre: "Boca Juniors 1981", talle: "M", precio: 85000, cant: 1, stock: 2 },
  { kit: "argentina", nombre: "Argentina 1986", talle: "L", precio: 92000, cant: 1, stock: 2 },
];

function bolsaHTML() {
  if (!BOLSA.length) return `<div class="bolsa-vacia">${camisetaSVG("vacia", "Gancho vacío")}
    <p class="display" style="font-size:var(--type-display-xs)">El gancho está vacío</p>
    <p class="muted">Elegí una camiseta y un talle para empezar.</p>
    <a class="btn btn-secundario" href="catalogo.html">Ver el catálogo</a></div>`;
  return BOLSA.map((r, i) => `<div class="renglon">
    <div class="renglon-foto" data-kit="${r.kit}" data-percha></div>
    <div><h3>${r.nombre}</h3><p>Talle ${r.talle}</p>
      <div class="cantidad" role="group" aria-label="Cantidad de ${r.nombre}">
        <button type="button" data-menos="${i}" aria-label="Restar una" ${r.cant <= 1 ? "disabled" : ""}>${icono("menos", "ico-sm")}</button>
        <output aria-live="polite">${r.cant}</output>
        <button type="button" data-mas="${i}" aria-label="Sumar una" ${r.cant >= r.stock ? "disabled" : ""}>${icono("mas", "ico-sm")}</button>
      </div></div>
    <div><p class="renglon-precio num-tab">${pesos(r.precio * r.cant)}</p>
      <button type="button" class="quitar" data-quitar="${i}" aria-label="Quitar ${r.nombre}">${icono("papelera", "ico-sm")}</button></div>
  </div>`).join("") + (BOLSA.some((r) => r.cant >= r.stock)
    ? `<p class="aviso">${icono("alerta", "ico-sm")}Llegaste al stock disponible de un talle.</p>` : "");
}

function pintarBolsa() {
  const cuerpo = document.querySelector("#bolsa .lateral-cuerpo");
  const total = BOLSA.reduce((s, r) => s + r.precio * r.cant, 0);
  const unidades = BOLSA.reduce((s, r) => s + r.cant, 0);
  cuerpo.innerHTML = bolsaHTML();
  document.querySelector("#bolsa .lateral-pie").hidden = !BOLSA.length;
  document.querySelector("#bolsa-total").textContent = pesos(total);
  document.querySelectorAll(".contador").forEach((c) => { c.textContent = unidades; c.hidden = !unidades; });
  renderKits();
}

function montarBolsa() {
  document.body.insertAdjacentHTML("beforeend", `<dialog id="bolsa" class="lateral" aria-labelledby="bolsa-titulo">
    <div class="lateral-cabeza"><h2 id="bolsa-titulo" class="display">Tu bolsa</h2>
      <button class="btn-icono" data-cerrar aria-label="Cerrar la bolsa">${icono("cerrar")}</button></div>
    <div class="lateral-cuerpo"></div>
    <div class="lateral-pie"><p class="total"><span>Subtotal</span><b id="bolsa-total" class="num-tab"></b></p>
      <p>El envío se calcula en el siguiente paso.</p>
      <a class="btn btn-primario btn-ancho" href="checkout.html">Iniciar compra</a></div>
  </dialog>`);
  pintarBolsa();
}

document.addEventListener("click", (e) => {
  const t = e.target;
  const abrir = t.closest("[data-abrir]");
  if (abrir) document.getElementById(abrir.dataset.abrir).showModal();
  if (t.closest("[data-cerrar]")) t.closest("dialog").close();
  if (t.nodeName === "DIALOG") t.close(); /* clic en el fondo */
  const mas = t.closest("[data-mas]"), menos = t.closest("[data-menos]"), quitar = t.closest("[data-quitar]");
  if (mas) { BOLSA[mas.dataset.mas].cant++; pintarBolsa(); }
  if (menos) { BOLSA[menos.dataset.menos].cant--; pintarBolsa(); }
  if (quitar) { BOLSA.splice(quitar.dataset.quitar, 1); pintarBolsa(); }
  const agregar = t.closest(".js-agregar");
  if (agregar) agregarABolsa(agregar.closest("[data-compra]"));
  const copiar = t.closest("[data-copiar]");
  if (copiar) {
    navigator.clipboard?.writeText(copiar.dataset.copiar);
    const txt = copiar.querySelector(".copiar-txt");
    txt.textContent = "Copiado";
    setTimeout(() => (txt.textContent = "Copiar"), 1600);
  }
});

/* Agregar: sin talle no agrega; avisa y lleva el foco al selector. Mismo talle suma cantidad */
function agregarABolsa(etq) {
  const elegido = etq.querySelector(".talle[aria-pressed=true]");
  const aviso = etq.querySelector(".falta-talle");
  if (!elegido) {
    aviso.textContent = "Elegí un talle para agregarla.";
    etq.querySelector(".talle:not([disabled])").focus();
    return;
  }
  aviso.textContent = "";
  const d = etq.dataset, talle = elegido.textContent.trim();
  const fila = BOLSA.find((r) => r.kit === d.prod && r.talle === talle);
  if (fila) fila.cant = Math.min(fila.cant + 1, fila.stock);
  else BOLSA.push({ kit: d.prod, nombre: d.nombre, talle, precio: +d.precio, cant: 1, stock: +(elegido.dataset.stock || 2) });
  pintarBolsa();
  document.getElementById("bolsa").showModal();
}

/* Galería de la ficha: puntos sincronizados con el desplazamiento */
function activarGaleria() {
  const pista = document.querySelector(".galeria-pista");
  if (!pista) return;
  const puntos = document.querySelectorAll(".galeria-puntos span");
  pista.addEventListener("scroll", () => {
    const i = Math.round(pista.scrollLeft / pista.clientWidth);
    puntos.forEach((p, j) => p.toggleAttribute("data-activo", i === j));
  }, { passive: true });
}

/* Barra de compra fija: aparece cuando la etiqueta sale de la pantalla */
function activarBarraCompra() {
  const etq = document.querySelector("[data-compra]"), barra = document.querySelector(".barra-compra");
  if (!etq || !barra) return;
  new IntersectionObserver(([en]) => barra.toggleAttribute("data-visible", !en.isIntersecting && en.boundingClientRect.top < 0)).observe(etq);
}

/* Catálogo: el mismo formulario de filtros en la columna lateral y en la hoja del celular */
function montarFiltros() {
  const tpl = document.getElementById("tpl-filtros");
  if (!tpl) return;
  document.querySelectorAll("[data-filtros]").forEach((destino, i) => {
    const form = tpl.content.cloneNode(true);
    form.querySelectorAll("[id]").forEach((el) => { el.id += "-" + i; });
    form.querySelectorAll("[for]").forEach((el) => { el.htmlFor += "-" + i; });
    destino.prepend(form);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  montarFiltros();
  if (document.body.hasAttribute("data-pedido-hecho")) BOLSA.length = 0;
  if (document.body.classList.contains("tienda") && !document.body.hasAttribute("data-sin-bolsa")) montarBolsa();
  activarGaleria();
  activarBarraCompra();
});
