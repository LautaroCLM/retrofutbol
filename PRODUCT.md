# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Elegido por el usuario y aprobado en la Etapa 1: Next.js (App Router) + TypeScript estricto, Firebase (Firestore, Auth y Storage; cambio del 2026-12-06, ver `docs/06-decisiones.md`), Tailwind CSS con tokens propios, primitivas Radix UI solo para componentes complejos y hosting en Vercel. Detalle en `docs/02-arquitectura.md`.

## Users

- **Clientes de la tienda**, que llegan mayormente desde Instagram y en el celular. Cuatro perfiles con peso real:
  - **Hinchas nostálgicos**: buscan la camiseta de su club o de una época que vivieron.
  - **Coleccionistas**: compran varias, conocen modelos y temporadas, y buscan por equipo y año.
  - **Moda y uso diario**: eligen la camiseta como prenda de estilo retro, más allá del club.
  - **Regalos**: compran para otra persona y necesitan certeza sobre el talle y la entrega.
- **Propietario / administrador**: gestiona catálogo, precios, stock y pedidos todos los días, muchas veces desde el celular (supuesto a confirmar, D9).

## Product Purpose

Todo Retro Fútbol vende reediciones nuevas de camisetas de fútbol retro, con varias unidades por talle. Hoy vende por Instagram. La plataforma propia existe para que el cliente pueda elegir y comprar solo (producto, talle, entrega y pago) sin depender de un mensaje directo, y para que el negocio administre todo desde un panel propio.

El éxito es que el negocio publique su catálogo real, reciba pedidos completos y cobrables (Mercado Pago, transferencia o efectivo en el retiro), los despache por Correo Argentino o los entregue en el retiro en persona, y gestione todo eso a diario desde el panel.

## Positioning

Lo que el negocio declara como propio:
- **Variedad y curaduría**: muchos equipos y épocas, elegidos con criterio y recorribles por club, selección y década.
- **Precio y promociones**: precios competitivos, con ofertas y descuentos frecuentes.
- **Atención cercana**: respuesta rápida y asesoramiento personal por WhatsApp.

La web combina la comodidad de una tienda propia con la cercanía de comprarle a alguien que te responde. No se declara fidelidad de reedición ni licencia oficial (ver D13 en `docs/06-decisiones.md`).

## Operating Context

- El tráfico nace en Instagram (link en la bio, historias, DMs) y se completa en el celular. Los links a productos y a listados filtrados se comparten por Instagram y WhatsApp.
- WhatsApp es el canal de consulta y de cierre de dudas (talle, envío, comprobante de transferencia).
- Entregas: Correo Argentino (domicilio o sucursal) y retiro en persona.
- Pagos: Mercado Pago Checkout Pro, transferencia bancaria (confirmada a mano en el panel) y efectivo en el retiro.
- Contexto argentino: los precios cambian seguido por la inflación, es habitual el descuento por transferencia y el botón de arrepentimiento es obligatorio.

## Capabilities and Constraints

- Tienda: catálogo con búsqueda, filtros (categoría, equipo, marca, época, talle, precio y disponibilidad) y orden; ficha con galería, talles con disponibilidad y guía de talles del molde; carrito; checkout como invitado; seguimiento de pedido por link privado.
- Panel: dashboard con bandeja de acción, productos (fotos, talles y stock, precios y promociones), pedidos con estados e historial, inventario con movimientos, taxonomías y configuración.
- Stock por producto y talle; los pedidos impagos reservan stock durante un tiempo configurable.
- Restricciones: no se simulan pagos ni integraciones; no se usan datos falsos como datos de producción; toda escritura se valida en el servidor y en la base de datos.
- Sin definir todavía: costos de envío y lugar del retiro (D3b), licencia de las reediciones (D13), emails transaccionales (D6) y descuento por transferencia (D11).

## Brand Commitments

- **Nombre**: Todo Retro Fútbol (monograma TRF).
- **Logo** (vinculante): insignia circular con forma de figurita troquelada; fondo negro, anillo blanco, pelota de cuero crema con trazo de tinta dibujado a mano y monograma TRF en azul acero con letras de remates bifurcados y contorno negro.
- **Paleta** (vinculante, del brief): negro, blanco roto, crema y el azul de la identidad.
- **Referencias** (del brief): revistas deportivas antiguas, archivos históricos de fútbol y tiendas especializadas en camisetas clásicas, combinadas con una interfaz moderna, limpia y profesional. No debe parecer antigua.
- **A evitar** (del brief): ecommerce genérico, exceso de tarjetas, gradientes sin criterio, interfaces sobrecargadas, animaciones exageradas, componentes repetidos sin razón y dashboards prefabricados.
- **Voz**: futbolera y cercana. De vos, con jerga de cancha y algo de humor, sin exagerar.

## Evidence on Hand

- Logo: recibido como imagen en la conversación, todavía **no** guardado en el proyecto. Se espera el original, ideal en vector, en `assets/brand/` (D4).
- No hay en el proyecto fotos de productos, catálogo, cifras de ventas, testimonios ni textos de políticas. **No se inventan**: cualquier contenido de demostración se marca como tal y se reemplaza por material real antes del lanzamiento.

## Product Principles

1. **La camiseta es la protagonista.** La foto y los datos (equipo, año y talle) van antes que cualquier decoración.
2. **De Instagram a la compra en pocos toques.** Mobile primero, compra como invitado y WhatsApp siempre a mano.
3. **Precio claro y verdadero.** El precio final, la oferta y el descuento por medio de pago se ven a la primera y siempre son reales.
4. **Explorar como una colección.** Se recorre por época, equipo y categoría, no solo con un buscador.
5. **El panel resuelve el día.** Lo que requiere acción aparece primero, y cargar o editar un producto es rápido, también desde el celular.

## Accessibility & Inclusion

Objetivo WCAG 2.2 AA en tienda y panel: contraste verificado (el azul del logo no alcanza para texto chico sobre fondo claro: se usa un azul profundo), áreas táctiles de al menos 44 px, navegación por teclado, foco visible, textos alternativos obligatorios en las fotos y respeto de `prefers-reduced-motion`.
