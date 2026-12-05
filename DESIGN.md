---
name: Todo Retro Fútbol
description: La utilería del club, ganchos numerados sobre pared de azulejo, con la etiqueta del utilero como lugar de compra.
colors:
  tinta: "#0F0F0F"
  tinta-700: "#3A3833"
  tinta-500: "#5E5A51"
  tinta-400: "#847F74"
  tinta-300: "#9A968C"
  tinta-200: "#C9C4B8"
  tinta-100: "#E5E1D6"
  esmalte: "#FAF8F3"
  azulejo: "#F3EDDD"
  junta: "#E8E0CB"
  blanco-hoja: "#FFFFFF"
  azul-profundo: "#2B5F86"
  azul-profundo-presionado: "#1F4766"
  azul-trf: "#4A86B0"
  azul-velo: "#DDE9F2"
  rojo-peligro: "#A3322A"
  rojo-peligro-suave: "#F7E1DC"
  verde-exito: "#2D6A43"
  verde-exito-suave: "#DFEDE3"
  ambar-aviso: "#85570A"
  ambar-aviso-suave: "#F6E8C8"
typography:
  hook-number:
    fontFamily: "Big Shoulders Stencil Display, Big Shoulders Stencil, Impact, sans-serif"
    fontSize: "clamp(7rem, 4rem + 12vw, 13rem)"
    fontWeight: 900
    lineHeight: 0.82
  display-lg:
    fontFamily: "Big Shoulders Display, Impact, Arial Narrow, sans-serif"
    fontSize: "clamp(2.125rem, 1.6rem + 2vw, 3rem)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "0.005em"
  display-md:
    fontFamily: "Big Shoulders Display, Impact, Arial Narrow, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "0.005em"
  display-sm:
    fontFamily: "Big Shoulders Display, Impact, Arial Narrow, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 900
    lineHeight: 0.95
  display-xs:
    fontFamily: "Big Shoulders Display, Impact, Arial Narrow, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 900
    lineHeight: 1
  body:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
  label-button:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1
  admin-h1:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  admin-h2:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  admin-body:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  admin-kpi:
    fontFamily: "Big Shoulders Display, Impact, Arial Narrow, sans-serif"
    fontSize: "2rem"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "\"tnum\""
rounded:
  none: "0"
  chapa: "3px"
  etiqueta: "4px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
  "20": "80px"
components:
  button-primary:
    backgroundColor: "{colors.azul-profundo}"
    textColor: "{colors.esmalte}"
    typography: "{typography.label-button}"
    rounded: "{rounded.chapa}"
    padding: "0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.azul-profundo-presionado}"
  button-secondary:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.tinta}"
    typography: "{typography.label-button}"
    rounded: "{rounded.chapa}"
    padding: "0 24px"
    height: "52px"
  button-secondary-hover:
    backgroundColor: "{colors.junta}"
  button-disabled:
    backgroundColor: "{colors.tinta-100}"
    textColor: "{colors.tinta-300}"
  button-admin:
    typography: "{typography.admin-body}"
    rounded: "{rounded.chapa}"
    padding: "0 16px"
    height: "40px"
  size-option:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.tinta}"
    typography: "{typography.display-xs}"
    rounded: "{rounded.chapa}"
    height: "46px"
  size-option-selected:
    backgroundColor: "{colors.azul-profundo}"
    textColor: "{colors.esmalte}"
  field:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.tinta}"
    typography: "{typography.body}"
    rounded: "{rounded.chapa}"
    padding: "0 12px"
    height: "48px"
  field-admin:
    typography: "{typography.admin-body}"
    height: "40px"
  utility-tag:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.etiqueta}"
    padding: "16px"
  mark-oferta:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.esmalte}"
    typography: "{typography.caption}"
    rounded: "{rounded.chapa}"
    padding: "0 8px"
    height: "24px"
  mark-nuevo:
    textColor: "{colors.tinta}"
    typography: "{typography.caption}"
    rounded: "{rounded.chapa}"
    padding: "0 8px"
    height: "24px"
  locker-door:
    backgroundColor: "{colors.azul-trf}"
    textColor: "{colors.tinta}"
    height: "90px"
  ink-band:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.esmalte}"
    height: "64px"
  admin-sheet:
    backgroundColor: "{colors.blanco-hoja}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.etiqueta}"
    padding: "16px"
  admin-sidebar:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.esmalte}"
    width: "232px"
  admin-sidebar-item-active:
    backgroundColor: "{colors.azul-profundo}"
    textColor: "{colors.esmalte}"
    rounded: "{rounded.chapa}"
    height: "40px"
---

# Design System: Todo Retro Fútbol

<!-- Fuente normativa de los valores: docs/diseno/tokens.css (Etapa 2.4). Registrado desde el prototipo aprobado de la Etapa 2.5 (docs/diseno/prototipo/). En la Etapa 3.1 los tokens pasan a src/styles/tokens.css y se exponen a Tailwind con @theme. Colores provisorios hasta el vector original del logo (D4). -->

## Overview

**Creative North Star: "La Utilería"**

La tienda es el cuarto de utilería del club. Cada camiseta cuelga de un gancho numerado sobre un riel de tinta, contra una pared de azulejo crema, y se compra desde la etiqueta del utilero que le cuelga al lado: nombre, temporada, precio, talles y el botón de compra, todo en una ficha de esmalte con borde de tinta y ojal. Debajo, los armarios de chapa azul agrupan las camisetas por época. La página se arma en bandas horizontales, como estantes, y los datos van en columnas fijas, como en la planilla del utilero.

El mundo es plano y nítido: tinta, crema y azul en colores llenos, contornos firmes de 2 px, radios mínimos de chapa. No hay texturas envejecidas, ni sombras difusas, ni gradientes, ni papel amarillento. La profundidad la dan el contorno, el contraste y las bandas de tinta. El rechazo confirmado es doble: la tienda genérica (fondo blanco, grilla de tarjetas con sombra, banner de descuento) y la web "vintage" de papel viejo con tipografía de máquina de escribir.

El sistema tiene dos registros. La tienda trabaja en modo Persuasión: display fluido, número del gancho enorme, ornamento de mundo (azulejo, riel, rejillas, esténcil). El panel trabaja en modo Operación: escala fija, cuerpo de 14 px, hojas blancas con filete y una sola familia de texto; del mundo conserva solo paleta, tipografía de cifras y la planilla de stock por talle.

**Key Characteristics:**
- Pared de azulejo crema con juntas al 7 % de tinta en cuadrícula de 46 px.
- Riel de tinta de 7 px y ganchos numerados en esténcil condensado enorme.
- Etiqueta del utilero: esmalte, borde de tinta de 2 px, radio de 4 px, ojal circular.
- Armarios de chapa azul TRF por década, con rejillas y rótulos en esténcil negro.
- Bandas de tinta llena como estantes: cartel, armarios, barras fijas y pie.
- Datos en planilla: columnas fijas, cifras tabulares, filas que cambian de estado en su lugar.

## Colors

Tres materiales y nada más: tinta casi negra, crema de azulejo y esmalte, y azul en dos tonos con funciones que no se cruzan; los colores de estado aparecen solo para comunicar estado.

### Primary
- **Azul profundo de acción** (azul-profundo): el único color de acción y selección. Botón primario ("Agregar a la bolsa", "Confirmar pedido"), talle elegido, casillero de época actual, ítem activo de la barra lateral del panel, paso actual del recorrido del pedido, enlaces de acción ("Ir") y foco de opción elegida. Hover y presionado bajan a azul-profundo-presionado. Lleva texto esmalte encima.

### Secondary
- **Azul TRF de firma** (azul-trf): el azul del logo. Vive en los armarios por época, en el monograma, en los contadores de la bolsa y de pendientes, en el subrayado activo del menú sobre tinta, en los títulos del pie y en las barras del gráfico de ventas. Sobre él, el texto es tinta; sobre tinta, él es la cifra. También es el color de la selección de texto.
- **Velo azul** (azul-velo): fondo suave de las notas informativas y del estado "Pago" en el panel. Nunca como color de acción.

### Neutral
- **Tinta** (tinta): texto principal, rieles, bandas (cartel, armarios, pie, barra de herramientas, barra de guardado), bordes fuertes de etiqueta y talle, marca de Oferta, anillo de foco.
- **Tinta 700** (tinta-700): borde de campo en hover; filete sobre tinta en el pie y la barra lateral.
- **Tinta 500** (tinta-500): texto secundario (5,9:1 sobre azulejo), placeholders.
- **Tinta 400** (tinta-400): borde de controles (campos, chips, opciones), bordes punteados de "sumar foto".
- **Tinta 300** (tinta-300): solo deshabilitado.
- **Tinta 200** (tinta-200): divisores decorativos y filetes de planilla; texto secundario sobre tinta.
- **Tinta 100** (tinta-100): fondo del botón deshabilitado, guías del gráfico, tramos pendientes del recorrido.
- **Azulejo** (azulejo): fondo de la tienda, de los paneles laterales y de las ranuras de foto del panel.
- **Esmalte** (esmalte): etiquetas, campos, opciones, barra de compra, fondo del panel, texto sobre tinta y sobre azul profundo.
- **Junta** (junta): hover de botones secundarios y talles; estado "En preparación".
- **Blanco de hoja** (blanco-hoja): solo las hojas de trabajo del panel.
- **Estados** (rojo-peligro, verde-exito, ambar-aviso y sus versiones suaves): errores, éxito, avisos de stock y estados de pedido. Uso funcional, nunca decorativo.

### Named Rules
**The Deep Blue Rule.** El azul profundo es acción o selección, y nada más. Si un elemento azul profundo no se puede tocar ni está elegido, está mal.

**The Signature Blue Rule.** El azul TRF es firma: armarios, monograma, contadores y cifras sobre tinta. Nunca es texto corrido sobre fondo claro ni color de un botón.

**The One Shape per Mark Rule.** Oferta es tinta llena con texto esmalte, y solo Oferta usa tinta llena. Nuevo es contorno de tinta de 2 px, y solo Nuevo usa contorno. Último talle y Agotado son texto sin caja (Agotado tachado y apagado). Un producto muestra una sola marca.

**The Provisional Palette Rule.** Los valores de color son provisorios hasta que llegue el vector original del logo (D4); cuando llegue, se ajustan los primitivos y los roles quedan.

## Typography

**Display Font:** Big Shoulders Display 800–900 (con Impact, Arial Narrow)
**Number Font:** Big Shoulders Stencil Display 900 (con Big Shoulders Stencil, Impact)
**Body Font:** Hanken Grotesk 400/600/700 (con system-ui, -apple-system, Segoe UI)

**Character:** Una condensada de cartel de estadio para nombres y precios, su versión esténcil (la letra pintada en la puerta del armario) para números de gancho, décadas y años, y una grotesca neutra y legible para todo lo que se lee de corrido.

### Hierarchy
- **Hook number** (esténcil 900, clamp 112–208 px, interlínea 0,82): el número del gancho del primer pantallazo y de la ficha. Nunca baja de 112 px. Los números de gancho en las grillas usan 34 px.
- **Display lg** (display 900, clamp 34–48 px, 0,95, mayúsculas): título de página; nombre en la etiqueta en escritorio.
- **Display md** (display 900, 34 px, 0,95, mayúsculas): nombre de la camiseta en la etiqueta del utilero.
- **Display sm** (display 900, 28 px): títulos de estante, total de la bolsa, títulos de paso del checkout.
- **Display xs** (display 900, 22 px): letras de talle, nombres en grilla, precios en grilla, índice de clubes.
- **Body** (Hanken 400, 16 px, 1,55): texto corrido; 16 px es el mínimo para leer de corrido en la tienda.
- **Body sm / Caption** (Hanken, 14 px / 13 px): datos de etiqueta, ayudas de campo, precios anteriores, leyendas. 13 px solo para leyendas.
- **Label** (Hanken 700, 18 px en tienda, 14 px en panel): texto de botones, en caja normal.
- **Admin** (Hanken 700: 24 / 20 / 18 px para h1/h2/h3; 400 a 14 px para tablas y formularios; 13 px para encabezados de tabla y notas): escala fija con razón ~1,2.
- **Admin KPI** (display 900, 32 px, cifras tabulares): cifras del dashboard y conteos de tareas (26 px).

### Named Rules
**The Three Voices Rule.** Esténcil para números de gancho, décadas, años, pasos y talles en la planilla de stock. Big Shoulders Display para nombres, precios y letras de talle. Hanken Grotesk para todo texto que se lee. Ninguna voz invade la tarea de otra.

**The Operation Type Rule.** El panel es Hanken Grotesk de punta a punta, a escala fija y sin tamaños fluidos. Las únicas excepciones son cifras: KPI y conteos en display, talles de la planilla de stock en esténcil.

**The Tabular Figures Rule.** Precios, cantidades, totales y datos bancarios se alinean con cifras tabulares (`tnum`), a la derecha en planilla.

## Layout

Contenedor de 1320 px máximo con margen lateral de 16 px en celular y 32 px desde 1024 px. Espaciado en base 4 (4 a 80 px). Puntos de quiebre observados: 640, 768 y 1024 px; el diseño se piensa primero en 390 px.

La tienda se arma en bandas horizontales a todo el ancho, como estantes: cartel de tinta fijo de 64 px, pared con gancho, banda de armarios, estantes de producto separados por 48 px, bloque "Cómo comprás" entre filetes de tinta de 2 px, pie de tinta. Primer pantallazo en celular: número del gancho a la izquierda, camiseta a la derecha (~60 % del ancho) y la etiqueta solapada 26 px por encima del borde de la pared, con "Agregar a la bolsa" a todo el ancho. En escritorio el gancho pasa a 7/5 columnas, igual que la ficha y el checkout.

Los estantes son grillas de 2 columnas en celular, 3 desde 768 px y 4 desde 1024 px; cada ítem cuelga de un tramo de riel de 5 px. En pantallas chicas el ornamento cae en pasos (azulejo, rejilla, esténcil) pero el número del gancho nunca se achica por debajo de su piso.

El panel es una barra lateral de tinta de 232 px en escritorio y, en celular, barra superior de 56 px más navegación inferior de cinco ítems. El contenido va en hojas blancas sobre fondo esmalte, columnas 2/1 en escritorio, ancho máximo 1160 px.

**The Fixed Columns Rule.** Los datos de producto, la bolsa, las cuentas del checkout y el stock van en columnas fijas tipo planilla. "Agotado" y "Último talle" cambian la fila en su lugar; nunca la sacan ni rompen la grilla.

## Elevation & Depth

El mundo es plano. No hay sombras en la tienda: la profundidad la dan los contornos de tinta, el solapado de la etiqueta sobre la pared y el contraste de las bandas llenas contra el azulejo. Las capas que se superponen (bolsa, filtros) son paneles laterales con un velo de tinta al 50 % detrás, sin sombra. Los "bordes" de botón secundario y de placa son trazos internos (inset), no elevación.

### Shadow Vocabulary
- **Overlay del panel** (`box-shadow: 0 12px 32px rgb(15 15 15 / 0.22)`): reservada solo para capas flotantes del panel (menús, popovers, diálogos). Definida en tokens; el prototipo todavía no tiene una capa que la use.

### Named Rules
**The Flat World Rule.** Ninguna superficie de la tienda proyecta sombra. Si algo necesita separarse, gana un borde de tinta o pasa a una banda.

## Shapes

Radios mínimos, de chapa: 3 px para botones, talles, campos, chips, marcas y estados; 4 px para la etiqueta del utilero, el resumen del checkout y las hojas del panel; 999 px solo para contadores. Las puertas y casilleros de armario tienen 3 px arriba y canto recto abajo, como chapa apoyada en la banda. Trazos: filete de 1 px para divisores y controles, tinta de 2 px para etiquetas, talles, foco de campo y marca Nuevo, riel de 7 px.

El ojal es la firma de forma: un círculo con el mismo borde de tinta y relleno azulejo, centrado arriba de cada etiqueta (16 px en la etiqueta grande, 10 px en la grilla, 14 px en la etiqueta de despacho). El resumen del checkout lo repite porque también es una etiqueta. Las fotos de producto son 4:5.

## Components

### Buttons
Chapas firmes, sin adornos.
- **Shape:** radio de chapa (3 px), alto 52 px en tienda, 40 px en panel, 44 px en barras sobre tinta.
- **Primary:** azul profundo con texto esmalte, Hanken 700 a 18 px, 24 px de relleno lateral; a todo el ancho dentro de la etiqueta.
- **Hover / Focus:** hover a azul-profundo-presionado en 160 ms; presionado escala a 0,97 en 120 ms ease-out; foco con anillo de tinta de 3 px a 2 px de distancia (esmalte sobre tinta).
- **Secondary:** esmalte con trazo interno de tinta de 2 px; hover a junta. Sobre tinta pasa a transparente con trazo esmalte.
- **Text:** subrayado, 600, sin caja.
- **Disabled:** tinta-100 con texto tinta-300, sin escala.
- **Icon:** 44×44 px, hover con velo de tinta al 7 % (esmalte al 12 % sobre tinta).

### Chips
- **Style:** filtros aplicados en esmalte, filete tinta-400, radio de chapa, 36 px de alto, 14 px 600, con cruz para quitar.

### Cards / Containers
No hay tarjetas: hay etiquetas y hojas.
- **Etiqueta del utilero:** esmalte, borde de tinta 2 px, radio 4 px, relleno 16 px (12 px en grilla), ojal arriba al centro. Contiene nombre, datos, precio, talles y compra.
- **Hoja del panel:** blanco, filete tinta-200 de 1 px, radio 4 px, sin sombra; una hoja por grupo de trabajo.
- **Shadow Strategy:** ninguna (ver Elevation & Depth).

### Inputs / Fields
- **Style:** esmalte, filete tinta-400 de 1 px, radio de chapa, 48 px de alto en tienda y 40 px en panel; etiqueta Hanken 600 a 14 px arriba, ayuda a 13 px abajo.
- **Focus:** el borde pasa a tinta de 2 px; hover a tinta-700.
- **Error:** borde rojo de 2 px y mensaje rojo 600 con ícono debajo. Checkbox y radio usan el azul profundo como color de acento.
- **Opción elegible** (envío, pago): fila esmalte con filete; al elegirla gana borde de tinta de 2 px y el título pasa a azul profundo.

### Navigation
- **Cartel (tienda):** banda de tinta fija de 64 px con la placa esmaltada (monograma + nombre con triple filete interno) y la bolsa con contador azul TRF. En escritorio, enlaces 600 con subrayado azul TRF de 2 px en hover y en la página actual.
- **Barra de herramientas del catálogo:** banda de tinta fija bajo el cartel con "Filtrar" y "Ordenar" en contorno esmalte.
- **Panel:** barra lateral de tinta; ítems de 40 px, activo en azul profundo con texto esmalte, hover con velo esmalte al 8 %, pendientes en píldora azul TRF. En celular, navegación inferior con el activo marcado por un filete superior azul TRF de 3 px.

### Selector de talle
Cuatro columnas iguales de 46 px de alto, borde de tinta de 2 px, letra en display 900 a 22 px. Elegido: azul profundo lleno con letra esmalte. Agotado: borde tinta-200, letra tachada y deshabilitada. Último: leyenda "Último" de 11 px debajo, sin cambiar la caja.

### Marcas de producto
Caja de 24 px, Hanken 700 a 13 px, radio de chapa. Oferta: tinta llena, texto esmalte, con el porcentaje. Nuevo: contorno de tinta de 2 px. Último talle: texto solo. Agotado: texto apagado y tachado.

### Armarios por época
Puertas de chapa azul TRF sobre la banda de tinta, cuatro columnas, 90 px de alto (128 px en escritorio), tres rejillas de tinta arriba a la izquierda, década en esténcil (34 / 56 px) abajo y cantidad arriba a la derecha. En el catálogo se reducen a casilleros de 60–64 px; el de la época actual pasa a azul profundo con texto esmalte.

### Planilla
Tablas de filete tinta-200, encabezado con filete de tinta de 2 px, cifras tabulares a la derecha. En la ficha, la primera columna (talle) va en esténcil; en el panel, la planilla de stock por talle es el gesto propio del mundo. Los estados de pedido son siempre ícono más texto sobre fondo suave (Pendiente ámbar, Pago velo azul, En preparación junta, Despachado verde, Cancelado rojo), nunca solo color.

### Movimiento
UI por debajo de 300 ms con ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`): presión 120 ms, cambios de color 160 ms, barra de compra y camiseta en hover 220 ms, paneles laterales 280 ms con curva de cajón. El único momento orquestado es la confirmación del pedido: la etiqueta de despacho cae del riel y se balancea (520 ms). Con `prefers-reduced-motion` todas las duraciones van a 0 y la caída se anula.

## Do's and Don'ts

### Do:
- **Do** reservar el azul profundo para lo que se toca o está elegido: botón primario, talle, casillero actual, ítem activo, paso actual.
- **Do** usar el azul TRF como firma: armarios, monograma, contadores, cifras sobre tinta.
- **Do** escribir números de gancho, décadas y años en esténcil, y nombres, precios y letras de talle en Big Shoulders Display.
- **Do** separar las secciones con bandas de tinta llena o filetes de tinta de 2 px, no con sombras.
- **Do** colgar cada producto de su riel y comprarlo desde su etiqueta con ojal.
- **Do** mostrar los estados del panel con ícono más texto sobre fondo suave.
- **Do** fotografiar los productos en 4:5; en la ficha del celular el cuadro se acorta (270–330 px) para que la etiqueta entre en el primer pantallazo.
- **Do** tratar las camisetas ilustradas del prototipo como provisorias: se reemplazan por fotos reales.
- **Do** llevar toda duración a 0 con `prefers-reduced-motion`.

### Don't:
- **Don't** usar el azul profundo como decoración, color de cifra o fondo de sección.
- **Don't** usar el azul TRF como texto corrido sobre azulejo, esmalte o blanco.
- **Don't** usar tinta llena para otra marca que no sea Oferta, ni contorno de tinta para otra marca que no sea Nuevo.
- **Don't** poner sombras en la tienda; la única sombra del sistema es la de capas flotantes del panel.
- **Don't** usar escudos de clubes ni logos de fabricantes como decoración de la interfaz: aparecen solo dentro de las fotos de producto.
- **Don't** agregar texturas envejecidas, papel amarillento, gradientes, brillos ni vidrio.
- **Don't** armar grillas de tarjetas con sombra ni banners de descuento.
- **Don't** animar entradas de sección, parallax ni efectos de scroll; el único momento largo es la confirmación.
- **Don't** usar tamaños fluidos en el panel.
