---
version: 1
slug: "src-app-store-page-tsx"
primary_target: "src/app/(store)/page.tsx"
related_targets: ["src/app/(store)/camisetas/page.tsx","src/app/(store)/camisetas/[slug]/page.tsx","src/app/(store)/checkout/page.tsx"]
---

# Tienda — inicio (y mundo de toda la tienda)

**Modo:** Persuade. **Superficie:** inicio de la tienda pública; el mismo mundo gobierna catálogo, ficha, carrito y checkout.

**Visitante y tarea:** llega desde Instagram en el celular (hinchas nostálgicos, coleccionistas, uso diario, regalos). Tiene que ver una camiseta, entender precio y talles y poder agregarla a la bolsa sin salir del primer viewport.

**Prueba y contenido:** fotos reales de producto (todavía no hay: se usan ilustraciones provisorias marcadas como tales). Diferenciales declarados: variedad y curaduría, precio y promociones, atención cercana por WhatsApp. Nada de licencias ni de fidelidad de reedición (D13 abierta).

**Boceto elegido:** `.impeccable/sketches/decision/assigned.html` (390×844). El build replica su disposición, paleta, tipografía y densidad.

**Momento memorable:** la camiseta colgada en su gancho numerado y la etiqueta del utilero, donde se compra.

## Direction contract

THESIS: La tienda es la utilería del club: cada camiseta cuelga en su gancho numerado con la etiqueta del utilero (equipo, año, talles, precio) y se compra desde esa etiqueta. Rechaza el banner de descuento sobre una grilla de tarjetas y la web vintage de papel envejecido.

OWN-WORLD: Pared de azulejo crema #F3EDDD como fondo; tinta #0F0F0F en rieles, banda del cartel y bandas de estante; armarios de chapa azul TRF #4A86B0 con rejillas y rótulos en esténcil negro; etiquetas en blanco esmalte #FAF8F3 con borde de tinta de 2 px y ojal; azul profundo #2B5F86 solo para acción y selección. Números de gancho en esténcil condensado enorme; datos en columnas fijas tipo planilla. Plano y nítido: sin texturas envejecidas, sin sombras difusas, bandas horizontales como estantes.

STORY: El visitante ve la camiseta colgada y grande, lee precio y talles sin buscar, la agrega a la bolsa desde la etiqueta y, si quiere más, abre el armario de su época.

FIRST VIEWPORT: Celular 390: banda de tinta de 64 px con el cartel enlozado (monograma + nombre) y la bolsa; pared de azulejo con riel y gancho; "07" en esténcil (~116 px) a la izquierda y la camiseta de la semana a la derecha (~60 % del ancho); etiqueta del utilero solapada con el nombre en display, precio y precio anterior, cuatro talles y "Agregar a la bolsa" a todo el ancho en azul profundo; armarios por época (70s a 00s) asomando abajo sobre la banda de tinta.

FORM: La Utilería, posición 3 de 7 en la lista propia; seed: 17f140bc9f785f8f

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Elevaciones (de los mundos descartados)

- Planilla del utilero: los datos de cada camiseta van en columnas fijas; "Agotado" y "Último talle" cambian la fila en su lugar sin romper la grilla.
- Ley de paleta: el azul profundo solo para acción y selección; la oferta tiene una única marca propia y nada más la usa.
- En pantallas chicas el ornamento cae en pasos declarados (azulejo, rejilla, esténcil) y el número del gancho nunca se achica.
- La página se arma en bandas horizontales, como estantes.
- Cada estante es un orden real: "Más vendidas" cuelga en el orden real de ventas.

## Decisiones abiertas

- Tipografías finales (esténcil para números, display condensada para nombres y grotesca para el texto): se eligen con un muestrario.
- Colores exactos: se extraen del logo original (D4).
- Fondo y estándar fotográfico.
