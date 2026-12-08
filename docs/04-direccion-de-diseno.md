# 04 — Dirección de diseño (propuesta para validar)

> Este documento fija la **dirección** y sus restricciones. La identidad visual definitiva (tipografías finales, tokens exactos y composición de cada pantalla) se cierra en la **Etapa 2**, con pruebas visuales reales y el proceso de la skill `impeccable` (ver la sección 10).

## 0. Dirección elegida: "La Utilería" (2026-12-04)

Elegida en la página de decisión de `impeccable`, entre la dirección sorteada, El Álbum, Muro de estrenos y el estándar del rubro. **Tiene prioridad sobre las secciones 2, 5 y 6 donde haya conflicto.** El contrato completo está en `.impeccable/surfaces/src-app-store-page-tsx.md` y el boceto elegido en `.impeccable/sketches/decision/assigned.html`.

**Tesis**: la tienda es la utilería del club. Cada camiseta cuelga en su gancho numerado con la etiqueta del utilero (equipo, año, talles y precio), y se compra desde esa etiqueta.

| Material del mundo | Rol en la interfaz |
|---|---|
| Pared de azulejo crema `#F3EDDD` | Fondo general de la tienda |
| Tinta `#0F0F0F` | Riel, banda del cartel (encabezado), bandas de estante, contornos |
| Armarios de chapa azul TRF `#4A86B0` con rejillas | Navegación por época y categoría; rótulos en esténcil negro |
| Etiqueta del utilero, blanco esmalte `#FAF8F3`, borde de tinta y ojal | El bloque de compra: nombre, precio, talles y botón |
| Números de gancho en esténcil | Recurso tipográfico principal (orden de la camiseta en su estante) |
| Azul profundo `#2B5F86` | Solo acción y selección |

**Cómo se traslada a cada pantalla** (a validar en los prototipos de la Etapa 2.5):
- **Catálogo**: estantes en bandas horizontales; cada camiseta en su gancho, con su número y una etiqueta resumida (equipo, año, precio y talles disponibles) en columnas fijas.
- **Ficha**: la camiseta colgada en grande con su galería; la etiqueta del utilero completa; la guía de talles como planilla.
- **Carrito y checkout**: la planilla del utilero (lista con columnas fijas); sin ornamento, foco total en completar.
- **Confirmación**: la etiqueta de despacho con el número de pedido, el único momento de deleite.
- **Panel** (modo Operación): el mundo aporta solo tipografía, paleta, densidad y un gesto propio: el stock por talle se muestra como la planilla del utilero. La organización y los controles son los estándar.

**Elevaciones incorporadas**: columnas fijas con estados que cambian en su lugar · ley de paleta (la oferta tiene una única marca propia) · el ornamento cae por niveles en pantallas chicas y el número del gancho nunca se achica · composición en bandas horizontales · los estantes ordenados por datos reales.

**Riesgo a vigilar**: si se carga de textura (azulejos, rejillas, óxido) se vuelve escenografía. Se ejecuta plano, nítido y moderno.

**Tipografía elegida (A · Esténcil de cartel)**: Big Shoulders Stencil para números de gancho y talles, Big Shoulders Display para nombres, precios y títulos, y Hanken Grotesk para texto e interfaz. En el panel se usa solo Hanken Grotesk (más Big Shoulders Display para las cifras del dashboard).

**Tokens (Etapa 2.4)**: `docs/diseno/tokens.css` (primitivos → semánticos → componentes) y la página visual `docs/diseno/referencia-tokens.html` con colores, escalas y estados de botón, talle, campo, marcas de producto, etiqueta, armarios y panel. Para verlas con las fuentes cargadas hay que servirlas por http (configuración `docs-diseno` en `.claude/launch.json`).

## 1. Lectura del logo

El logo es una **insignia circular con forma de figurita troquelada**: fondo negro, anillo blanco y, adentro, una pelota de cuero color crema dibujada con trazo de tinta grueso, con costuras, cordón y líneas de movimiento hechas a mano. Encima, el monograma **TRF** en azul acero, con letras de remates bifurcados (estilo toscano, como la rotulación deportiva y de circo de principios del siglo XX) y contorno negro.

Lo que el logo dice y la web tiene que sostener:
- **Tinta, no gradiente.** Contornos negros firmes y colores planos. Nada de brillos, sombras suaves ni vidrio.
- **Hecho a mano, no rústico.** El trazo tiene pulso humano, pero el dibujo es limpio y seguro.
- **Objeto coleccionable.** El borde blanco sobre negro remite a la figurita del álbum: algo que se busca, se junta y se cuida.
- **El azul es la firma.** Aparece una vez y con fuerza; no es un color de relleno.

## 2. Tesis

**"El archivo vivo de la camiseta."** Cada camiseta se presenta como una pieza de archivo: tiene época, equipo, marca, historia y estado. La tienda se recorre como se hojea una colección: por época, por equipo, por la camiseta que uno tuvo de chico. La interfaz es moderna, rápida y limpia. Lo retro aparece en el **material gráfico** (la tinta, la figurita, la cifra grande, la ficha técnica), no en texturas envejecidas ni en tipografías gastadas.

Lo que esta tesis rechaza: la tienda de ropa genérica (fondo blanco, grilla de cards con sombra, banner con descuento) y su opuesto previsible, la web "vintage" de papel amarillento con tipografía de máquina de escribir.

## 3. Paleta provisional

Valores aproximados, tomados a ojo de la imagen del logo. Se extraen con exactitud del archivo original en la Etapa 2.

| Rol | Nombre | Valor aprox. | Uso |
|---|---|---|---|
| Estructura | **Tinta** | `#0F0F0F` | Bandas estructurales (encabezado, pie, franja de la ficha técnica), texto principal, contornos. |
| Fondo de catálogo | **Blanco roto** | `#FAF8F3` | Fondo donde viven las fotos: calmo, para que la camiseta sea la protagonista. |
| Material | **Cuero** (crema) | `#F3EDDD` | Superficies con carácter: ficha técnica, resumen del pedido, estados vacíos. No es el fondo general. |
| Firma | **Azul TRF** | `#4A86B0` | Sobre tinta, como en el logo (contraste 4,9:1): monograma, cifras grandes, selección activa sobre fondos oscuros. |
| Acción | **Azul profundo** | `#2B5F86` | Botones primarios, links y selección sobre fondos claros (6,4:1 con texto blanco). |

Verificación de contraste (WCAG):

| Combinación | Contraste | Uso permitido |
|---|---|---|
| Tinta sobre blanco roto / cuero | 18,1 / 16,4 | Todo |
| Azul TRF sobre tinta | 4,86 | Texto normal y grande ✓ |
| Azul TRF sobre blanco roto | 3,71 | **Solo texto grande o elementos gráficos** ✗ para texto común |
| Blanco sobre azul TRF | 3,71 | ✗ para botones con texto chico → se usa azul profundo |
| Azul profundo sobre blanco roto / cuero | 6,42 / 5,83 | Todo ✓ |

**Estrategia de color: estructura en tinta.** El negro organiza la página en bandas y bloques, el blanco roto deja respirar a las fotos, el cuero aparece como material puntual y el azul se reserva para la firma y la acción. Los colores de estado (error, éxito, aviso) se definen en la Etapa 2 dentro de esta familia y se usan con más frecuencia en el panel.

## 4. Tipografía (candidatas a probar en la Etapa 2)

Criterios: el titular tiene que **dialogar con el monograma** sin imitarlo; el texto corrido tiene que ser muy legible en el celular; las cifras (precio, talle, año) son protagonistas y piden numerales con carácter. Máximo dos familias.

| Opción | Titulares y cifras | Texto e interfaz | Idea |
|---|---|---|---|
| A — Prensa deportiva | Grotesca con eje de ancho variable (p. ej. **Archivo** Condensed/Expanded Black) | La misma familia en ancho normal | Una sola familia con mucho rango: titulares tipo revista deportiva y texto sobrio. |
| B — Monograma | Display de remates bifurcados o con slab atlético (p. ej. **Graduate** o una toscana comercial), solo en cifras y titulares cortos | Grotesca neutra (p. ej. **Hanken Grotesk** o **Schibsted Grotesk**) | Eco directo del logo, dosificado. Riesgo: disfraz si se abusa. |
| C — Dorsal | Condensada de cartelería de estadio (p. ej. **Big Shoulders Display**) | Grotesca neutra | Números de camiseta y marcadores; muy deportiva. |

Se descartan de entrada Bebas Neue, Anton y Oswald (gastadas en el rubro deportivo), y Playfair, las display con itálica y las monoespaciadas para etiquetas (clichés de interfaz generada). Las tipografías se autohospedan con `next/font`. Si se elige una tipografía comercial, se presupuesta su licencia web.

## 5. Lenguaje gráfico

- **Trazo de tinta**: ilustraciones de línea derivadas del logo (costuras, cordón, líneas de movimiento) usadas con moderación en estados vacíos, la confirmación del pedido y la página 404. Nunca como relleno decorativo.
- **Borde de figurita**: el anillo blanco sobre negro como recurso para *un* elemento coleccionable (por ejemplo, la ficha técnica de la camiseta o la confirmación de compra), no para todas las tarjetas.
- **La cifra grande**: año, talle y precio compuestos en tamaño grande, como dorsales o marcadores. Es el recurso tipográfico principal.
- **Bandas de tinta**: secciones separadas por bloques de color pleno en lugar de líneas finas y sombras.
- Bordes rectos o con radio mínimo, sin sombras difusas. La profundidad la dan el contorno y el contraste.
- **Marcas de terceros**: los escudos de clubes y los logos de fabricantes aparecen solo en las fotos de producto, nunca como decoración de la interfaz (ver D13).

## 6. Tienda (modo Persuasión)

**Inicio.** El primer viewport muestra **camisetas, no un banner**: una camiseta destacada fotografiada en grande, una línea que dice qué es TRF y el acceso directo al catálogo por época (70s · 80s · 90s · 00s). Debajo: novedades, destacados, recorridos por categoría y equipo, y la información de confianza (envíos, pagos y cambios) en una sola banda breve.

**Catálogo.** Grilla de 2 columnas en el celular y de 3 o 4 en escritorio, con fotos 4:5. Barra fija con "Filtrar" y "Ordenar": los filtros se abren en una hoja inferior con contadores, y los filtros aplicados se muestran como chips removibles. Cada producto muestra foto (en escritorio, el dorso al pasar el mouse), equipo y año, precio y una sola etiqueta cuando corresponde: *Nuevo*, *Oferta*, *Último talle* o *Agotado*.

**Ficha.** La foto ocupa el ancho completo en el celular y se desliza. El nombre se compone como pieza de archivo ("Boca Juniors · 1981 · Titular"). Le siguen el precio, el selector de talle con disponibilidad, la guía de talles del molde y el botón "Agregar al carrito", fijo abajo en el celular. La **ficha técnica** (equipo, temporada, marca, tipo y material) es el momento de firma visual de la tienda. Por último, el botón "Consultar por WhatsApp" y las camisetas relacionadas.

**Carrito y checkout.** El carrito se abre en un panel lateral. El checkout es una sola página, en tres pasos, sin distracciones y sin el menú completo. La confirmación muestra el número de pedido como una **entrada de cancha**: es el único momento de deleite explícito de la compra.

```
 Celular · Ficha                 Celular · Catálogo
┌───────────────────────┐       ┌───────────────────────┐
│ ≡   [TRF]     Bolsa 2 │       │ ≡   [TRF]     Bolsa 2 │
├───────────────────────┤       │ Camisetas · 80s    x  │
│                       │       │ [Filtrar] [Ordenar v] │
│      FOTO 4:5         │       │ ┌────────┐┌────────┐  │
│   (deslizar · o o o)  │       │ │  foto  ││  foto  │  │
│                       │       │ │        ││        │  │
├───────────────────────┤       │ └────────┘└────────┘  │
│ BOCA JUNIORS          │       │ Boca 1981  Argentina  │
│ 1981 · Titular        │       │ $ 85.000   1986       │
│ $ 85.000 (antes 95.000)│      │            $ 92.000   │
│ Talle  [S][M][L][XL]  │       │ ┌────────┐┌────────┐  │
│ Medidas >             │       │ │  foto  ││  foto  │  │
│ ## FICHA TÉCNICA ##   │       │ └────────┘└────────┘  │
├───────────────────────┤       └───────────────────────┘
│ [ Agregar al carrito ]│  <- fija
└───────────────────────┘
```
*(Esquemas de jerarquía, no de estilo. Precios y productos ilustrativos.)*

## 7. Panel administrativo (modo Operación)

En el panel el diseño sirve a la tarea. La marca vive en los detalles (barra lateral en tinta con el monograma, azul para la selección y la acción, cifras con numerales tabulares) y nunca en la organización de la pantalla. Los controles son los estándar: tablas con encabezados ordenables, pestañas, inputs y selects.

- **Navegación**: barra lateral en escritorio; en el celular, navegación inferior con Inicio, Pedidos, Productos y Stock, más un menú para el resto.
- **Dashboard**: arriba, la **bandeja de acción** (por cobrar, por preparar, por enviar y stock bajo), porque eso es lo que el dueño necesita resolver cada mañana. Después, los indicadores del período con su variación, el gráfico de ventas por día, los más vendidos y los últimos pedidos. Nada de tarjetas decorativas.
- **Productos**: tabla con miniatura, nombre, equipo y año, precio editable en la misma fila, stock con desglose por talle y un interruptor de publicación. Acciones masivas: publicar, ocultar y ajustar precio en %.
- **Editor de producto**: una sola página con secciones (Fotos → Datos → Precio → Talles y stock → Descripción → Visibilidad → SEO) y una barra de guardado fija. Las fotos se arrastran o se toman con la cámara. Los talles se cargan en una grilla (talle × stock) y se elige la guía de talles del molde. Hay un botón "Duplicar".
- **Pedidos**: pestañas por estado con contador. En el detalle, una acción principal que cambia según el estado ("Marcar como pagado" → "Pasar a preparación" → "Marcar como enviado"), una línea de tiempo con el historial y un botón de WhatsApp al cliente.
- **Inventario**: ajuste rápido (+/−) con motivo e historial filtrable.
- Densidad media-alta, escala tipográfica compacta (1,125–1,2), estados de carga con esqueletos y estados vacíos que enseñan qué hacer.

## 8. Responsive, accesibilidad y movimiento

- Diseño mobile-first; se valida en 375, 768, 1024 y 1440 px. Áreas táctiles de al menos 44 px. Sin scroll horizontal.
- WCAG 2.2 AA, foco visible con el contorno de tinta y azul, textos alternativos obligatorios en las fotos y orden de lectura lógico.
- **Movimiento**: transiciones de interfaz de menos de 300 ms con curvas *ease-out*, para paneles, hojas inferiores, cambio de foto y respuesta al tocar. Un único momento orquestado: la confirmación del pedido (excepción posterior, pedida por el negocio: la pantalla de entrada de la primera visita; ver `06-decisiones.md`). Nada de animaciones de entrada en cada sección, parallax ni efectos de scroll. Se respeta `prefers-reduced-motion`.

## 9. Fotografía (lo que más impacta en el resultado)

La calidad visual de la tienda depende más de las fotos que de cualquier componente. Recomendación de estándar:
- Formato vertical **4:5**, fondo liso y constante en todas las fotos (a definir en la Etapa 2: cuero/crema o gris neutro), con luz difusa.
- Secuencia fija: frente · dorso · detalle del escudo o sponsor · cuello y etiqueta · detalle de tela o costura.
- Con el mismo estándar en todo el catálogo, la grilla se ve como una colección curada y no como un mercado de usados.

## 10. Uso de skills en la Etapa 2

| Skill | Uso |
|---|---|
| `impeccable` | `init` (registro de producto en PRODUCT.md), creación del mundo visual con su proceso de direcciones, `shape` por superficie (tienda en modo Persuasión, panel en modo Operación) y, en la Etapa 4, `audit`, `critique` y `polish`. Su motor (descarga verificada) quedó autorizado el 2026-12-04. |
| `frontend-design` | Principios contra lo genérico: tipografía con intención, una sola audacia por pantalla y textos claros. |
| `ui-ux-pro-max` | Listas de control de accesibilidad, interacción táctil y formularios, y guías específicas de Next.js. Su recomendación automática de sistema de diseño (bordó y dorado, estilo "motion-driven") **se descartó** porque contradice la paleta de la marca y el pedido de animaciones sutiles. |
| `design-system` | Arquitectura de tokens en tres capas (primitivos → semánticos → componentes). |
| `emil-design-eng` | Criterio de animación y sensación de los componentes (duraciones, curvas, interrupción). |
| `dataviz` | Gráficos del dashboard. |
| `web-design-guidelines` | Revisión de la interfaz implementada en la Etapa 4. |
| `logo-design` | Solo para derivar versiones del logo existente (favicon, monograma solo, versión horizontal), sin rediseñarlo. |
