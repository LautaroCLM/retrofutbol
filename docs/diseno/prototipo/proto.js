/* Prototipo TRF — datos ilustrativos e ilustraciones provisorias de camisetas.
   Nada de esto es catálogo real: se reemplaza por la base de datos y fotos reales. */

const KITS = {
  boca:        { base: "#1D3A8A", banda: "#F2C230" },
  river:       { base: "#F4F4F2", diagonal: "#D3242C" },
  argentina:   { rayas: ["#74ACDF", "#F4F4F2"] },
  racing:      { rayas: ["#7DB4E3", "#F4F4F2"] },
  independiente:{ base: "#C8102E" },
  sanlorenzo:  { rayas: ["#1E3A8A", "#C8102E"] },
  velez:       { base: "#F4F4F2", ve: "#1F4E9C" },
  holanda:     { base: "#F36C21" },
  italia:      { base: "#1E5BB8" },
  brasil:      { base: "#F7D117", cuello: "#1E8F4E" },
  alemania:    { base: "#F4F4F2", pecho: ["#0F0F0F", "#D3242C", "#F2C230"] },
  milan:       { rayas: ["#C8102E", "#0F0F0F"] },
};

const CUERPO = "M78 30 C92 40 148 40 162 30 L214 52 L236 116 L196 128 L190 104 L190 258 L50 258 L50 104 L44 128 L4 116 L26 52 Z";
let kitId = 0;

function camisetaSVG(nombre, etiqueta, percha) {
  const k = KITS[nombre] || { base: "#C9C4B8" };
  const id = "k" + (++kitId);
  let relleno = `<rect width="240" height="262" fill="${k.base || "#FFF"}"/>`;
  if (k.banda) relleno += `<rect y="126" width="240" height="40" fill="${k.banda}"/>`;
  if (k.diagonal) relleno += `<path d="M30 60 L80 40 L230 250 L180 270 Z" fill="${k.diagonal}"/>`;
  if (k.ve) relleno += `<path d="M70 34 L120 120 L170 34 L150 34 L120 88 L90 34 Z" fill="${k.ve}"/>`;
  if (k.rayas) relleno = Array.from({ length: 9 }, (_, i) =>
    `<rect x="${i * 27 - 2}" width="27" height="262" fill="${k.rayas[i % 2]}"/>`).join("");
  if (k.pecho) relleno += k.pecho.map((c, i) => `<rect y="${92 + i * 14}" width="240" height="14" fill="${c}"/>`).join("");
  const cuello = k.cuello ? `<path d="M80 31 Q120 64 160 31" fill="none" stroke="${k.cuello}" stroke-width="9"/>` : "";
  return `<svg viewBox="0 0 240 262" role="img" aria-label="${etiqueta || "Ilustración provisoria de camiseta"}">
    <defs><clipPath id="${id}"><path d="${CUERPO}"/></clipPath></defs>
    ${percha ? `<path d="M120 0v10M108 22q12-14 24 0M70 32Q120 14 170 32" fill="none" stroke="#0F0F0F" stroke-width="4.5" stroke-linecap="round"/>` : ""}
    <g clip-path="url(#${id})">${relleno}${cuello}</g>
    <path d="${CUERPO}" fill="none" stroke="#0F0F0F" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M86 32 Q120 62 154 32" fill="none" stroke="#0F0F0F" stroke-width="4"/>
  </svg>`;
}

/* Catálogo ilustrativo (precios en ARS, stock por talle) */
const CATALOGO = [
  { n: "07", equipo: "Boca Juniors", anio: 1981, tipo: "Titular", kit: "boca", precio: 85000, antes: 95000, talles: { S: 3, M: 2, L: 1, XL: 0 }, epoca: "80s", vendidas: 1 },
  { n: "12", equipo: "Argentina", anio: 1986, tipo: "Titular", kit: "argentina", precio: 92000, talles: { S: 0, M: 4, L: 2, XL: 3 }, epoca: "80s", nuevo: true, vendidas: 2 },
  { n: "31", equipo: "River Plate", anio: 1986, tipo: "Titular", kit: "river", precio: 88000, talles: { S: 2, M: 3, L: 2, XL: 1 }, epoca: "80s", vendidas: 3 },
  { n: "23", equipo: "Vélez Sarsfield", anio: 1994, tipo: "Titular", kit: "velez", precio: 78000, talles: { S: 0, M: 0, L: 1, XL: 0 }, epoca: "90s", vendidas: 6 },
  { n: "05", equipo: "Independiente", anio: 1984, tipo: "Titular", kit: "independiente", precio: 80000, antes: 89000, talles: { S: 1, M: 2, L: 2, XL: 1 }, epoca: "80s", vendidas: 4 },
  { n: "18", equipo: "San Lorenzo", anio: 1995, tipo: "Titular", kit: "sanlorenzo", precio: 79000, talles: { S: 2, M: 2, L: 0, XL: 1 }, epoca: "90s", vendidas: 8 },
  { n: "41", equipo: "Racing Club", anio: 1988, tipo: "Titular", kit: "racing", precio: 82000, talles: { S: 1, M: 3, L: 3, XL: 2 }, epoca: "80s", nuevo: true, vendidas: 5 },
  { n: "09", equipo: "Holanda", anio: 1988, tipo: "Titular", kit: "holanda", precio: 90000, talles: { S: 2, M: 2, L: 1, XL: 1 }, epoca: "80s", vendidas: 9 },
  { n: "14", equipo: "Italia", anio: 1982, tipo: "Titular", kit: "italia", precio: 90000, talles: { S: 1, M: 1, L: 2, XL: 0 }, epoca: "80s", vendidas: 7 },
  { n: "27", equipo: "Brasil", anio: 1970, tipo: "Titular", kit: "brasil", precio: 95000, talles: { S: 0, M: 2, L: 2, XL: 1 }, epoca: "70s", vendidas: 10 },
  { n: "33", equipo: "Alemania", anio: 1990, tipo: "Titular", kit: "alemania", precio: 92000, talles: { S: 2, M: 2, L: 2, XL: 2 }, epoca: "90s", nuevo: true, vendidas: 11 },
  { n: "44", equipo: "Milan", anio: 1989, tipo: "Titular", kit: "milan", precio: 89000, talles: { S: 1, M: 0, L: 1, XL: 1 }, epoca: "80s", vendidas: 12 },
];

const pesos = (v) => "$ " + v.toLocaleString("es-AR");

function tallesHTML(t) {
  return Object.entries(t).map(([talle, q]) => q > 0 ? `<span>${talle}</span>` : `<s aria-label="${talle} agotado">${talle}</s>`).join("");
}

function marcaHTML(p) {
  const disp = Object.values(p.talles).filter((q) => q > 0);
  if (p.antes) return `<span class="marca marca-oferta">Oferta −${Math.round((1 - p.precio / p.antes) * 100)}%</span>`;
  if (p.nuevo) return `<span class="marca marca-nuevo">Nuevo</span>`;
  if (disp.length === 1 && disp[0] === 1) return `<span class="marca marca-ultimo">Último talle</span>`;
  return "";
}

function ganchoItem(p) {
  return `<li class="gancho-item">
    <a class="gancho-link" href="ficha.html" aria-label="${p.equipo} ${p.anio} ${p.tipo}, ${pesos(p.precio)}">
      <span class="gancho-num stencil" aria-hidden="true">${p.n}</span>
      <div class="gancho-foto" data-kit="${p.kit}" data-percha></div>
      <div class="gancho-etq">
        <p class="gancho-nombre display">${p.equipo}</p>
        <p class="gancho-datos"><span class="stencil">${p.anio}</span><span>${p.tipo}</span></p>
        <p class="gancho-precio num-tab"><b>${pesos(p.precio)}</b>${p.antes ? `<s>${pesos(p.antes)}</s>` : ""}</p>
        <p class="gancho-talles" aria-label="Talles">${tallesHTML(p.talles)}</p>
        <p class="gancho-marca">${marcaHTML(p)}</p>
      </div>
    </a></li>`;
}

function renderEstantes() {
  document.querySelectorAll("[data-estante]").forEach((ul) => {
    const tipo = ul.dataset.estante;
    let items = [...CATALOGO];
    if (tipo === "novedades") items = items.filter((p) => p.nuevo).concat(items.filter((p) => !p.nuevo)).slice(0, 4);
    if (tipo === "vendidas") items = items.sort((a, b) => a.vendidas - b.vendidas).slice(0, 4);
    if (tipo === "relacionadas") items = items.filter((p) => p.epoca === "80s" && p.n !== "07").slice(0, 4);
    if (ul.dataset.limite) items = items.slice(0, +ul.dataset.limite);
    ul.innerHTML = items.map(ganchoItem).join("");
  });
}

function renderKits() {
  document.querySelectorAll("[data-kit]:not([data-listo])").forEach((el) => {
    el.innerHTML = camisetaSVG(el.dataset.kit, el.dataset.alt, "percha" in el.dataset);
    el.dataset.listo = "";
  });
}

const MONOGRAMA = `<svg class="monograma" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#0F0F0F"/><circle cx="20" cy="20" r="17" fill="#FAF8F3"/><circle cx="20" cy="20" r="14.5" fill="#F3EDDD" stroke="#0F0F0F" stroke-width="1.5"/><text x="20" y="25" text-anchor="middle" font-family="Big Shoulders Display" font-weight="900" font-size="15" fill="#4A86B0" stroke="#0F0F0F" stroke-width=".6">TRF</text></svg>`;

function icono(nombre, clase = "ico") {
  const base = document.documentElement.dataset.raiz || "";
  return `<svg class="${clase}" aria-hidden="true"><use href="${base}iconos.svg#${nombre}"/></svg>`;
}

/* Selector de talle: un solo talle presionado por grupo */
function activarTalles() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".talle");
    if (!b || b.disabled) return;
    b.parentElement.querySelectorAll(".talle").forEach((x) => x.setAttribute("aria-pressed", x === b));
    const form = b.closest("[data-compra]");
    const btn = form && form.querySelector(".js-agregar");
    const aviso = form && form.querySelector(".falta-talle");
    if (aviso) aviso.textContent = "";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-monograma]").forEach((el) => (el.innerHTML = MONOGRAMA));
  renderEstantes();
  renderKits();
  activarTalles();
});
