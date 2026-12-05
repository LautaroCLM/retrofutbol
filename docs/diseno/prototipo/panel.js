/* Panel del prototipo: navegación compartida, gráfico de ventas y editor. Datos ilustrativos. */
const pic = (n, c = "ico") => `<svg class="${c}" aria-hidden="true"><use href="../iconos.svg#${n}"/></svg>`;
const NAV = [["index.html", "inicio", "Inicio"], ["pedido.html", "pedidos", "Pedidos", 8], ["producto.html", "camiseta", "Productos"],
  ["#", "stock", "Stock"], ["#", "etiquetas", "Catálogo"], ["#", "ajustes", "Configuración"]];

(function montarPanel() {
  const actual = document.body.dataset.seccion;
  const cur = (t) => (t === actual ? ' aria-current="page"' : "");
  document.querySelector("[data-lado]").innerHTML = `
    <a class="placa" href="index.html"><span data-monograma></span><span>Panel TRF</span></a>
    <nav aria-label="Panel">${NAV.map(([h, i, t, p]) => `<a class="item" href="${h}"${cur(t)}>${pic(i)}${t}${p ? `<span class="pend" aria-label="${p} pendientes">${p}</span>` : ""}</a>`).join("")}</nav>
    <div class="abajo"><a class="item" href="../index.html">${pic("ojo")}Ver la tienda</a><a class="item" href="#">${pic("salir")}Salir</a></div>`;
  document.querySelector("[data-barra-sup]").innerHTML = `<span data-monograma></span><b>Panel TRF</b>`;
  document.querySelector("[data-nav-inf]").innerHTML = NAV.slice(0, 4).map(([h, i, t]) => `<a href="${h}"${cur(t)}>${pic(i)}${t}</a>`).join("")
    + `<a href="#">${pic("menu")}Más</a>`;
})();

/* Ventas diarias ilustrativas de 30 días (una serie, sin leyenda) */
const VENTAS = [2, 1, 0, 3, 1, 2, 4, 1, 0, 1, 2, 3, 1, 1, 0, 2, 5, 1, 1, 2, 0, 1, 3, 2, 1, 0, 2, 4, 1, 2].map((p, i) => ({ dia: i + 5, pedidos: p, monto: p * 78000 }));

function graficoVentas() {
  const cont = document.querySelector("[data-grafico]");
  if (!cont) return;
  const W = Math.max(300, cont.clientWidth), H = 180, base = 156, max = 5 * 78000, paso = W / VENTAS.length, ancho = paso - 4;
  const y = (v) => base - (v / max) * 140;
  const fecha = (d) => (d <= 30 ? `${d} nov` : `${d - 30} dic`);
  const guias = [0, 0.5, 1].map((f) => `<line class="guia" x1="0" x2="${W}" y1="${y(max * f)}" y2="${y(max * f)}"/>
    <text x="0" y="${y(max * f) - 4}">${f ? pesos(max * f) : ""}</text>`).join("");
  const barras = VENTAS.map((d, i) => {
    const x = i * paso + 2, alto = Math.max(base - y(d.monto), d.monto ? 4 : 0);
    const r = Math.min(4, alto / 2);
    const forma = alto ? `<path class="barra" d="M${x} ${base}V${base - alto + r}q0 -${r} ${r} -${r}h${ancho - 2 * r}q${r} 0 ${r} ${r}V${base}Z"/>` : `<path class="barra"/>`;
    return `<rect class="golpe" x="${i * paso}" y="0" width="${paso}" height="${base}" data-i="${i}"/>${forma}`;
  }).join("");
  const ejes = [0, 10, 20, 29].map((i) => `<text x="${i * paso + paso / 2}" y="${H - 4}" text-anchor="middle">${fecha(VENTAS[i].dia)}</text>`).join("");
  cont.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventas por día de los últimos 30 días. Detalle en la vista de tabla.">${guias}${barras}${ejes}</svg><div class="tip" role="status"></div>`;
  const tip = cont.querySelector(".tip");
  cont.addEventListener("pointermove", (e) => {
    const g = e.target.closest(".golpe");
    cont.querySelectorAll(".barra.activa").forEach((b) => b.classList.remove("activa"));
    if (!g) { tip.removeAttribute("data-visible"); return; }
    const d = VENTAS[g.dataset.i], caja = cont.getBoundingClientRect(), rg = g.getBoundingClientRect();
    g.nextElementSibling.classList.add("activa");
    tip.innerHTML = `<b>${fecha(d.dia)}</b>: ${pesos(d.monto)} en ${d.pedidos} ${d.pedidos === 1 ? "pedido" : "pedidos"}`;
    tip.style.left = rg.left - caja.left + rg.width / 2 + "px";
    tip.style.top = y(d.monto) - 6 + "px";
    tip.setAttribute("data-visible", "");
  });
  cont.addEventListener("pointerleave", () => tip.removeAttribute("data-visible"));
  document.querySelector("[data-tabla-ventas] tbody").innerHTML = VENTAS.map((d) =>
    `<tr><td>${fecha(d.dia)}</td><td class="num">${d.pedidos}</td><td class="num">${pesos(d.monto)}</td></tr>`).join("");
}

function alternarVista() {
  document.querySelectorAll("[data-vista]").forEach((b) => b.addEventListener("click", () => {
    b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    document.querySelector("[data-grafico]").hidden = b.dataset.vista !== "grafico";
    document.querySelector("[data-tabla-ventas]").hidden = b.dataset.vista !== "tabla";
  }));
}

/* Editor: oferta calculada, pasos de stock y aviso de cambios sin guardar */
function editor() {
  const form = document.querySelector("[data-editor]");
  if (!form) return;
  const precio = form.querySelector("#precio"), antes = form.querySelector("#antes"), calc = form.querySelector("[data-oferta]");
  const barra = document.querySelector(".barra-guardar p");
  const num = (el) => +el.value.replace(/\D/g, "");
  const ofertar = () => {
    const p = num(precio), a = num(antes);
    calc.innerHTML = a > p && p ? `<span class="marca marca-oferta">Oferta −${Math.round((1 - p / a) * 100)}%</span> Así se muestra en la tienda.`
      : a && a <= p ? `<span class="tono-alerta">${pic("alerta", "ico-sm")}</span>El precio anterior tiene que ser mayor al actual.` : "Sin oferta.";
  };
  form.addEventListener("input", () => { ofertar(); barra.textContent = "Cambios sin guardar"; });
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso]");
    if (!b) return;
    const inp = b.parentElement.querySelector("input");
    inp.value = Math.max(0, +inp.value + +b.dataset.paso);
    inp.closest("tr").classList.toggle("stock-bajo", +inp.value <= 1);
    barra.textContent = "Cambios sin guardar";
  });
  ofertar();
}

document.addEventListener("DOMContentLoaded", () => { graficoVentas(); alternarVista(); editor(); });
