# 06 — Decisiones

## A. Decisiones pendientes

| # | Decisión | Opciones | Recomendación | Qué cambia |
|---|---|---|---|---|
| **D3b** | **Costo del envío por Correo Argentino y datos del retiro** | Tarifa fija nacional · tarifa por zona (p. ej. AMBA / resto del país) · envío gratis desde un monto · dónde y en qué horarios se retira | Tarifa por zona configurable en el panel y envío gratis opcional desde un monto. | Métodos y costos del checkout; texto de la página de envíos. |
| **D4** | **Recursos disponibles** | Logo original en vector (SVG, AI o PDF) · fotos actuales de productos · cantidad aproximada de productos y talles habituales · textos reales de envíos, cambios y preguntas frecuentes | Guardar el logo en `assets/brand/`. | Fidelidad de la identidad, estándar de fotos y contenido real (no se inventan políticas). |
| **D13** | **Cómo se presentan las reediciones** | ¿Son reediciones con licencia oficial o versiones retro sin licencia? | Describirlas con precisión en las fichas y no usar escudos ni logos de marcas como decoración de la interfaz. Si no son licenciadas, consultar con un abogado de marcas antes del lanzamiento. | Textos de producto, SEO, uso de marcas de terceros en la web y en la publicidad. |
| D5 | Tiempo de reserva de un pedido impago | 12 h · 24 h · 48 h | 24 h para transferencia. Los pagos con MP se confirman al instante por webhook. | Riesgo de sobreventa vs. stock bloqueado. |
| D6 | Emails transaccionales | Sí (pedido recibido, pago confirmado, enviado) · No (solo WhatsApp) | Sí, con un proveedor como Resend. | Requiere dominio propio verificado. |
| D7 | Hosting y presupuesto mensual | Vercel Pro + Supabase Pro (~US$45/mes) · alternativa más barata con más configuración | Vercel Pro + Supabase Pro: backups y uso comercial permitido. | Costos fijos. |
| D8 | Dominio | ¿Ya existe? (p. ej. `todoretrofutbol.com.ar`) | Registrar el `.com.ar` y, si se puede, el `.com`. | Emails, SEO y links de Instagram. |
| D9 | Uso del panel desde el celular | Supuesto: sí, para pedidos, stock y alta de productos con fotos de la cámara | Confirmar. | Prioridad del diseño responsive del panel. |
| D10 | Usuarios del panel | Solo el dueño · dueño y colaboradores | Roles `owner` y `staff` desde el inicio. | Gestión de usuarios en la configuración. |
| D11 | Descuento por pago con transferencia | No · Sí, con X % | Común en el mercado; se configura y se muestra en la ficha. | Cálculo de totales y mensajes de precio. |
| D12 | Situación fiscal | Monotributo · Responsable Inscripto · ¿se factura cada venta? | Definir con el contador. | Datos fiscales en el checkout y una futura integración con ARCA. |
| D14 | Cuenta de Mercado Pago | ¿El negocio ya tiene cuenta (vendedor) en MP? | Necesaria antes del módulo 3.9; se trabaja primero con credenciales de prueba. | Integración de pagos. |

### Decisiones de la Etapa 2 (más adelante)
- Fondo y estándar fotográfico.

## B. Registro de decisiones tomadas

| Fecha | Decisión | Origen |
|---|---|---|
| 2026-12-04 | TypeScript, React/Next.js, PostgreSQL con Supabase (base de datos, auth y storage) | Pedido inicial |
| 2026-12-04 | Mobile-first; la tienda prioriza el tráfico que llega desde Instagram | Pedido inicial |
| 2026-12-04 | No se simulan pagos ni integraciones: primero se definen los servicios | Pedido inicial |
| 2026-12-04 | Identidad visual construida a partir del logo existente (negro, blanco roto, crema y azul) | Pedido inicial |
| 2026-12-04 | Trabajo por etapas con validación antes de avanzar | Pedido inicial |
| 2026-12-04 | **Etapa 1 aprobada**: arquitectura (Next.js + Supabase + Vercel), modelo de datos inicial y alcance del MVP | Validación del usuario |
| 2026-12-04 | **D1** — Se venden **reediciones nuevas** con varias unidades por talle. Sin campo de condición; las medidas se cargan por guía de talles del molde (`size_charts`) | Usuario |
| 2026-12-04 | **D2** — **Mercado Pago Checkout Pro dentro del MVP**, activo antes del lanzamiento abierto (se admite un lanzamiento suave con transferencia) | Usuario |
| 2026-12-04 | **D3** — Entregas: **Correo Argentino** (domicilio o sucursal) y **retiro en persona**. Falta definir costos y lugar del retiro (D3b) | Usuario |
| 2026-12-04 | Se autoriza el motor de la skill `impeccable` (descarga verificada por SHA-256) para la Etapa 2 | Usuario |
| 2026-12-04 | `PRODUCT.md` escrito: clientes (hinchas nostálgicos, coleccionistas, uso diario, regalos), diferenciales (variedad y curaduría, precio y promociones, atención cercana) y voz futbolera y cercana | Usuario (entrevista de `impeccable init`) |
| 2026-12-04 | **Mundo visual: "La Utilería"** (camisetas colgadas en ganchos numerados, etiqueta del utilero, armarios azules por época). Construcción guiada por código, sin comps de imagen | Usuario (página de decisión) |
| 2026-12-04 | **Tipografía A · Esténcil de cartel**: Big Shoulders Stencil (números), Big Shoulders Display (nombres y precios) y Hanken Grotesk (texto e interfaz, también en el panel). Gratuitas (OFL), autohospedadas con `next/font` | Usuario (muestrario `docs/diseno/especimen-tipografico.html`) |
| 2026-12-04 | **Tokens de la Etapa 2.4 aprobados** (`docs/diseno/tokens.css`); colores sujetos a ajuste con el logo original | Usuario |
| 2026-12-04 | **Prototipos navegables de la Etapa 2.5 aprobados** (`docs/diseno/prototipo/`): tienda (inicio, catálogo, ficha, bolsa, checkout, confirmación) y panel (inicio, editor de producto, detalle de pedido) | Usuario |
| 2026-12-04 | **Etapa 2 cerrada**: `DESIGN.md` (2.6) aprobado como sistema de diseño de referencia para la implementación | Usuario |
| 2026-12-05 | **Etapa 3.0 (Fundaciones)**: Next.js 16.5, TypeScript estricto, Tailwind 4, ESLint, Prettier, Vitest 5, entorno validado con Zod, Supabase local y CI en GitHub Actions. Repositorio privado `LautaroCLM/todo-retro-futbol` | Usuario |
| 2026-12-05 | Supabase local con `auto_expose_new_tables: false`: ninguna tabla queda en la API sin un GRANT explícito en su migración | Técnica (seguridad) |
| 2026-12-05 | Google Fonts unificó Big Shoulders Display y Text en **Big Shoulders** con eje de tamaño óptico: el corte Display se obtiene con `opsz 72` (mismo diseño aprobado, otro empaquetado). Igual para Big Shoulders Stencil | Técnica (3.1) |
| 2026-12-05 | El panel (`/admin`) y la referencia de componentes (`/componentes`) devuelven 404 en producción hasta que exista autenticación (3.2) | Técnica (seguridad) |
