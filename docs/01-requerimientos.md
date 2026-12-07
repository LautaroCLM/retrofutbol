# 01 — Documento de requerimientos

## 1. Visión

Todo Retro Fútbol (TRF) vende camisetas de fútbol retro y hoy usa Instagram como canal de venta principal. El producto es una plataforma propia con dos entornos conectados:

- **Tienda pública**: donde el cliente explora, elige talle y compra sin depender de un mensaje directo.
- **Panel administrativo**: donde el propietario gestiona productos, stock, pedidos y configuración sin tocar código.

**Éxito del MVP**: que el negocio pueda publicar su catálogo real, recibir pedidos completos (producto, talle, entrega y pago definidos), cobrarlos por los medios acordados y despacharlos, todo administrado desde el panel.

## 2. Usuarios

| Usuario | Situación | Lo que necesita |
|---|---|---|
| **Cliente desde Instagram** (mayoría) | Llega desde el celular: link en la bio, una historia o un DM. Viene por una camiseta puntual o a curiosear. | Ver la camiseta grande, saber si hay su talle, el precio final y comprar en pocos pasos. Poder consultar por WhatsApp. |
| **Cliente que busca** | Busca un equipo, una época o una camiseta concreta ("Boca 81", "Argentina 86"). | Búsqueda tolerante y filtros claros: equipo, época, talle y precio. |
| **Propietario / administrador** | Gestiona el negocio a diario, muchas veces desde el celular. | Cargar productos rápido, ajustar precios y stock, ver qué pedidos requieren acción y cambiarles el estado. |

> Supuesto a confirmar: el propietario usa el panel también desde el celular (ver `06-decisiones.md`).

## 3. Requerimientos funcionales — Tienda

### 3.1 Catálogo y búsqueda
- RF-T01 Listado de camisetas publicadas con foto principal, equipo, temporada, precio, precio anterior (si hay oferta) y disponibilidad.
- RF-T02 Búsqueda por texto sobre nombre, equipo, temporada, marca y características. Tolera acentos y errores menores ("velez" encuentra "Vélez").
- RF-T03 Filtros combinables: categoría, equipo, marca, época/década, talle disponible, rango de precio, disponibilidad y tipo de camiseta (titular, suplente, arquero…).
- RF-T04 Orden: novedades, precio ascendente/descendente, más vendidos.
- RF-T05 Los filtros y el orden quedan en la URL: un link filtrado se puede compartir en Instagram o WhatsApp.
- RF-T06 Estados vacíos útiles: sin resultados, se sugiere quitar filtros o se muestran camisetas relacionadas.

### 3.2 Ficha de producto
- RF-T07 Galería con varias fotos (frente, dorso, detalles, etiqueta), con zoom y gesto de deslizar en el celular.
- RF-T08 Nombre, equipo, temporada, marca, tipo, descripción y características.
- RF-T09 Selector de talle que muestra la disponibilidad de cada uno (agotado, última unidad).
- RF-T10 Guía de talles del molde de la camiseta (ancho y largo en cm por talle), porque los moldes retro calzan distinto que los actuales.
- RF-T11 Precio final; si hay promoción, precio anterior tachado. Si se configura un descuento por transferencia, se muestra con su precio.
- RF-T12 Agregar al carrito, con confirmación visible.
- RF-T13 Botón "Consultar por WhatsApp" con un mensaje prearmado que incluye producto y talle.
- RF-T14 Camisetas relacionadas (mismo equipo o misma época).

### 3.3 Carrito
- RF-T15 Carrito accesible desde cualquier página (panel lateral) y persistente en el navegador.
- RF-T16 Modificar cantidades (con el stock disponible como tope) y eliminar productos.
- RF-T17 Al abrir el carrito y al iniciar la compra, precios y stock se revalidan contra el servidor; los cambios se informan con claridad.

### 3.4 Compra (checkout)
- RF-T18 Compra como invitado, sin crear cuenta.
- RF-T19 Una sola página con tres secciones: datos de contacto → entrega → pago, y el resumen del pedido siempre visible (plegable en el celular).
- RF-T20 Entrega: envío por Correo Argentino (a domicilio o sucursal) y retiro en persona, según la configuración.
- RF-T21 Pago: medios habilitados en la configuración. En el MVP: Mercado Pago (Checkout Pro), transferencia bancaria y efectivo en el retiro (si se ofrece).
- RF-T22 Confirmación con número de pedido, instrucciones de pago (alias/CBU copiables) y link para enviar el comprobante por WhatsApp.
- RF-T23 Página privada de seguimiento del pedido mediante un link con token no adivinable.
- RF-T24 Email de confirmación y de cambios de estado (si se aprueba el servicio de email).

### 3.5 Información institucional
- RF-T25 Páginas editables desde el panel: envíos, cambios y devoluciones, preguntas frecuentes, guía de talles, términos y privacidad.
- RF-T26 Contacto: WhatsApp, Instagram, email y, si corresponde, dirección o zona de retiro.
- RF-T27 **Botón de arrepentimiento** visible desde la página principal (obligatorio en Argentina para ventas online, Res. SCI 424/2020): un formulario que registra la solicitud y le devuelve al cliente un código de trámite.

## 4. Requerimientos funcionales — Panel administrativo

### 4.1 Dashboard
- RF-A01 Período seleccionable: hoy, 7 días, 30 días, mes actual o rango personalizado.
- RF-A02 Indicadores: facturación (pedidos pagados), cantidad de pedidos y ticket promedio.
- RF-A03 **Bandeja de acción** primero: pedidos pendientes de pago, por preparar y por enviar, cada uno con su enlace directo.
- RF-A04 Gráfico de ventas por día del período.
- RF-A05 Productos más vendidos (unidades y facturación).
- RF-A06 Productos y talles con stock bajo o agotado.
- RF-A07 Últimos pedidos.

### 4.2 Productos
- RF-A08 Crear, editar, duplicar, despublicar y archivar (borrado lógico). El borrado definitivo solo se permite si el producto nunca se vendió.
- RF-A09 Subir varias fotos, reordenarlas, elegir la portada y cargar el texto alternativo (con una propuesta automática). Se puede subir desde la cámara del celular.
- RF-A10 Precio, precio anterior (promoción) y precio distinto por talle si hiciera falta.
- RF-A11 Asignar categoría, equipo, temporada, marca, tipo de camiseta y guía de talles.
- RF-A12 Talles y variantes: grilla de talles con stock por talle.
- RF-A13 Marcas de visibilidad: publicado/oculto, destacado, nuevo.
- RF-A14 Edición rápida desde el listado: precio, stock por talle y publicación, sin abrir la ficha completa.
- RF-A15 Ajuste masivo de precios por porcentaje (todo el catálogo, por categoría o por selección), con vista previa antes de aplicar. Muy relevante con la inflación.
- RF-A16 SEO: título y descripción generados automáticamente y editables.

### 4.3 Pedidos
- RF-A17 Listado con pestañas por estado (con contadores), búsqueda por número, cliente o email y filtro por fecha.
- RF-A18 Detalle: cliente, contacto, productos con talle y cantidad, totales, entrega, pago, notas del cliente y notas internas.
- RF-A19 Estados: `pendiente de pago → pagado → en preparación → enviado / listo para retirar → entregado`, más `cancelado`. Solo se permiten transiciones válidas.
- RF-A20 Al marcar como enviado se carga el código de seguimiento y el correo o transporte.
- RF-A21 Historial de estados: quién cambió qué y cuándo.
- RF-A22 Cancelar un pedido devuelve el stock reservado y queda registrado como movimiento.
- RF-A23 Botón para escribirle al cliente por WhatsApp con el número de pedido.

### 4.4 Inventario
- RF-A24 Stock independiente por producto y talle.
- RF-A25 Registro de entradas (compra o reposición), salidas (venta), ajustes (con motivo obligatorio) y devoluciones.
- RF-A26 Historial de movimientos filtrable por producto, tipo y fecha.
- RF-A27 Umbral de stock bajo global, configurable por producto.

### 4.5 Catálogo (taxonomías)
- RF-A28 ABM (alta, baja y modificación) de categorías, equipos (club o selección), temporadas, marcas y talles (con orden de visualización).
- RF-A29 Ordenar categorías y elegir cuáles aparecen en la navegación de la tienda.

### 4.6 Configuración
- RF-A30 Datos del negocio, contacto, WhatsApp y redes sociales.
- RF-A31 Métodos de envío: nombre, tipo (envío o retiro), costo, envío gratis desde un monto y plazo estimado.
- RF-A32 Medios de pago: Mercado Pago (activar o desactivar), transferencia (titular, alias, CBU y descuento %) y efectivo en el retiro.
- RF-A33 Tiempo de reserva de un pedido pendiente de pago.
- RF-A34 Textos de las páginas institucionales.

## 5. Requerimientos no funcionales

| Área | Requerimiento |
|---|---|
| Seguridad | Toda escritura (productos, precios, stock, pedidos) se valida en el servidor y se protege con reglas de seguridad de Firebase (el navegador nunca escribe). El público nunca puede modificar datos del catálogo ni de los pedidos. |
| Integridad | Crear un pedido y reservar stock es una sola operación atómica. Los precios se recalculan en el servidor y nunca se toman del navegador. |
| Rendimiento | En el celular, objetivo de LCP < 2,5 s, CLS < 0,1 e INP < 200 ms (Core Web Vitals) en catálogo y ficha. Imágenes en AVIF/WebP con tamaños adaptados. |
| SEO | Páginas renderizadas en el servidor, URLs legibles en español, metadatos, Open Graph para compartir en redes, sitemap y datos estructurados de producto. |
| Accesibilidad | WCAG 2.2 AA: contraste, navegación por teclado, foco visible, textos alternativos y movimiento reducido. |
| Mobile-first | Diseño pensado primero para 375 px; áreas táctiles de al menos 44 px; el panel también se puede usar en el celular para los flujos diarios. |
| Mantenibilidad | TypeScript estricto, módulos por dominio, archivos chicos y validaciones compartidas entre el navegador y el servidor. |
| Legal (AR) | Botón de arrepentimiento, política de privacidad (Ley 25.326), precios finales visibles y términos y condiciones. Validar con un profesional antes del lanzamiento. |

## 6. Reglas de negocio iniciales

1. El stock vive en la variante (producto + talle). El stock total del producto es la suma de sus variantes.
2. Un producto sin variantes con stock aparece como "Agotado" y no se puede comprar.
3. Un pedido pendiente de pago **reserva** el stock durante un tiempo configurable. Si vence sin pago, se cancela solo y el stock vuelve.
4. Los precios y nombres se copian dentro del pedido al momento de la compra: si el producto cambia después, el pedido no se altera.
5. "En oferta" se deduce de que exista un precio anterior mayor que el actual: no hace falta marcarlo a mano.
6. Todo cambio de stock genera un movimiento de inventario. Nunca se edita un número sin dejar registro.
7. Las ventas del dashboard cuentan los pedidos pagados o posteriores, nunca los pendientes ni los cancelados.
