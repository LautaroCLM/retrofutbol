# 05 — MVP y plan de etapas

## 1. Criterio del MVP

El MVP es la versión mínima que permite **vender todos los días sin depender de los DMs**: catálogo real publicado, pedidos completos y cobrables, stock confiable y un panel que el dueño usa sin ayuda. Todo lo que no cumple ese criterio queda para después.

## 2. Alcance

### Incluido en el MVP

| Tienda | Panel |
|---|---|
| Inicio con destacados, novedades y acceso por época y categoría | Login seguro (registro cerrado, MFA opcional) |
| Catálogo con búsqueda, filtros (categoría, equipo, marca, época, talle, precio y disponibilidad) y orden | Dashboard: bandeja de acción, indicadores, ventas por día, más vendidos, stock bajo y últimos pedidos |
| Ficha con galería, talles con disponibilidad, guía de talles, ficha técnica y consulta por WhatsApp | Productos: alta, edición, duplicado, publicación, fotos múltiples, talles y stock, precio y precio anterior, destacado y nuevo |
| Carrito en panel lateral, persistente y revalidado contra el servidor | Edición rápida de precio, stock y publicación desde el listado; ajuste masivo de precios en % |
| Checkout como invitado: contacto → entrega → pago | Pedidos: listado por estado, detalle, transiciones válidas, historial, seguimiento y cancelación con devolución de stock |
| Pago con Mercado Pago (Checkout Pro), transferencia con instrucciones reales y efectivo en el retiro (si aplica) | Inventario: entradas, ajustes con motivo, historial y alertas |
| Confirmación y página privada de seguimiento | Catálogo: categorías, equipos, temporadas, marcas y talles |
| Páginas de envíos, cambios, preguntas frecuentes, talles, términos y privacidad | Configuración: negocio, contacto, redes, envíos, medios de pago, reserva y textos |
| Botón de arrepentimiento | Vencimiento automático de pedidos impagos |
| SEO base: metadatos, Open Graph, sitemap y datos estructurados | |

**Según las decisiones**: emails transaccionales (D6). Mercado Pago ya está confirmado dentro del MVP (D2): se puede hacer un lanzamiento suave con transferencia, pero MP tiene que estar activo antes del lanzamiento abierto.

### Fuera del MVP (y por qué)

| Funcionalidad | Motivo |
|---|---|
| Cuentas de cliente | El invitado reduce la fricción desde Instagram; las cuentas suman complejidad sin vender más al principio. |
| Cupones, programa de puntos | Se agregan cuando haya ventas que optimizar. |
| Reseñas, lista de deseos, blog | Sin volumen inicial no aportan. |
| Cotización automática con correos | Primero se valida con tarifas por zona configuradas a mano. |
| Facturación electrónica ARCA | Depende del régimen fiscal (D12); se integra después. |
| Feed de catálogo de Meta/Instagram | Útil después de que el catálogo esté estable. |
| Permisos finos por usuario | Dos roles (dueño y staff) alcanzan. |

### Primeras funcionalidades después del MVP (en orden sugerido)

1. **"Avisame cuando vuelva"** para talles agotados: recupera ventas cuando se repone stock.
2. Colecciones curadas (p. ej. "México 86", "Los 90 en Argentina").
3. Cupones de descuento.
4. Cotización automática de envíos con Correo Argentino por código postal.
5. Facturación electrónica.
6. Cuentas de cliente con historial de pedidos.

## 3. Etapas de desarrollo

Cada etapa termina con una **validación explícita** antes de pasar a la siguiente.

### Etapa 1 — Planificación ✅ (este paquete de documentos)
Validación: aprobar la arquitectura, el modelo, la dirección y el MVP, y responder las decisiones de `06-decisiones.md`.

### Etapa 2 — Diseño
| Paso | Entregable |
|---|---|
| 2.1 | `PRODUCT.md` (registro del producto) a partir de las decisiones |
| 2.2 | Logo en vector y sus variantes de uso (favicon, monograma, horizontal) |
| 2.3 | Mundo visual: dos o tres direcciones concretas sobre esta tesis → elección |
| 2.4 | Tokens (color, tipografía, espaciado, radios, movimiento) y especificación de componentes con todos sus estados |
| 2.5 | Prototipos navegables de las pantallas clave en celular y escritorio: inicio, catálogo, ficha, carrito, checkout, confirmación, dashboard, editor de producto y detalle de pedido |
| 2.6 | `DESIGN.md` con el sistema aprobado |

Validación: aprobar los prototipos en celular y escritorio.

### Etapa 3 — Implementación (por módulos)
| Módulo | Contenido | Cómo se valida |
|---|---|---|
| 3.0 Fundaciones | Repositorio Git, Next.js + TypeScript + Tailwind, lint, formato, variables de entorno validadas, Supabase local (luego Firebase, ver `06-decisiones.md`) y CI (tipos, lint y tests) | El proyecto corre y el CI pasa |
| 3.1 Design system | Tokens, tipografías, componentes base y estructura de tienda y panel | Página de referencia de componentes revisada |
| 3.2 Datos y acceso | Modelo del catálogo en Firestore (esquemas Zod), reglas de seguridad, tests de reglas, login del panel y roles | Tests de seguridad en verde |
| 3.3 Productos (panel) | Taxonomías, editor de productos, fotos, talles y stock inicial | Alta de un producto real de punta a punta desde el celular |
| 3.4 Catálogo (tienda) | Inicio, catálogo, búsqueda, filtros, ficha y SEO base | Navegación real con productos cargados |
| 3.5 Compra | Carrito, checkout, `create_order`, confirmación, seguimiento, Turnstile y emails | E2E de compra completa; prueba de concurrencia sobre la última unidad |
| 3.6 Pedidos e inventario | Gestión de estados, historial, movimientos y vencimiento automático | Ciclo de vida completo de un pedido |
| 3.7 Dashboard | Bandeja de acción, métricas y gráficos | Cifras contrastadas contra los pedidos de prueba |
| 3.8 Configuración y contenido | Ajustes, páginas institucionales y botón de arrepentimiento | Cambiar la configuración se refleja en la tienda |
| 3.9 Mercado Pago (confirmado, D2) | Checkout Pro, webhook con firma, idempotencia y conciliación | Pagos en modo prueba de MP aprobados y rechazados |

### Etapa 4 — Pruebas, calidad y lanzamiento
- Revisión de seguridad (reglas de Firebase, Server Actions, secretos, abuso del checkout).
- E2E en celular y escritorio; responsive en 375, 768, 1024 y 1440 px.
- Rendimiento (Core Web Vitals) y SEO técnico.
- Auditoría de UX y accesibilidad con las skills de diseño.
- Carga del catálogo real, textos legales revisados, dominio, producción con backups y monitoreo de errores.
- Lanzamiento suave (link desde Instagram a un público reducido) → ajustes → lanzamiento abierto.
