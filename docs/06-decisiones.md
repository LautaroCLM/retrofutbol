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
| 2026-12-05 | **Etapa 3.0 (Fundaciones)**: Next.js 16.5, TypeScript estricto, Tailwind 4, ESLint, Prettier, Vitest 5, entorno validado con Zod, Supabase local y CI en GitHub Actions. Repositorio privado `LautaroCLM/todo-retro-futbol` (renombrado a `LautaroCLM/retrofutbol` el 2026-12-07) | Usuario |
| 2026-12-05 | Supabase local con `auto_expose_new_tables: false`: ninguna tabla queda en la API sin un GRANT explícito en su migración | Técnica (seguridad) |
| 2026-12-05 | Google Fonts unificó Big Shoulders Display y Text en **Big Shoulders** con eje de tamaño óptico: el corte Display se obtiene con `opsz 72` (mismo diseño aprobado, otro empaquetado). Igual para Big Shoulders Stencil | Técnica (3.1) |
| 2026-12-05 | El panel (`/admin`) y la referencia de componentes (`/componentes`) devuelven 404 en producción hasta que exista autenticación (3.2) | Técnica (seguridad) |
| 2026-12-06 | **Cambio de plataforma: Supabase → Firebase** (Firestore, Auth, Storage). Pedido del usuario antes de implementar el catálogo. Motivos: los emuladores de Firebase corren con Java y no con Docker (que no se sostenía en la máquina de desarrollo) y el plan gratuito es amplio. Costos asumidos: sin SQL ni funciones en la base, la lógica transaccional pasa al servidor; la búsqueda de texto y algunos reportes se resuelven aparte (decisión de la 3.4) | Usuario |
| 2026-12-06 | Las migraciones y tests SQL de la 3.2 original se descartaron (no llegaron a ejecutarse). Quedan como equivalentes: esquemas Zod del catálogo, reglas de Firestore y Storage, y tests de reglas contra los emuladores | Técnica (3.2) |
| 2026-12-06 | **Toda escritura pasa por el servidor** (Admin SDK). Las reglas de Firebase deniegan cualquier escritura desde el navegador, incluso del staff, y limitan la lectura pública a productos publicados y taxonomías activas. El Admin SDK ignora las reglas, así que `requireStaff()` y Zod son la barrera real | Técnica (seguridad) |
| 2026-12-06 | El rol del panel (`owner` / `staff`) es un *custom claim* de Firebase Auth fijado solo por el servidor. El ingreso se hace en el servidor (API REST de Identity Toolkit) y emite una cookie de sesión `httpOnly`, sin cargar el SDK de cliente. No hay pantalla de registro; el alta es con `npm run staff:create`. Una cuenta sin claim no entra y no recibe sesión | Técnica (seguridad) |
| 2026-12-06 | La app se niega a arrancar si `FIREBASE_AUTH_EMULATOR_HOST` está definida en producción (los emuladores aceptan tokens sin firma) | Técnica (seguridad) |
| 2026-12-06 | Los talles y las fotos viven dentro del documento del producto (una lectura por ficha; stock transaccional sobre un solo documento). El stock no se edita desde formularios: solo `applyStockMovement()` (3.3) | Técnica (3.2) |
| 2026-12-06 | `/admin` ya no devuelve 404 en producción: lo protege `requireStaff()` (la referencia `/componentes` sigue siendo solo de desarrollo) | Técnica (seguridad) |
| 2026-12-06 | Pendientes por el cambio: MFA del propietario (requiere Identity Platform), desactivar el alta de usuarios en la consola de Firebase antes del lanzamiento, y cron de vencimiento de reservas con Vercel Cron en lugar de `pg_cron` | Técnica |
| 2026-12-07 | **Etapa 3.3a (Taxonomías)**: categorías, equipos, temporadas, marcas y talles se administran en `/admin/catalogo`. El id del documento es el slug del nombre: la unicidad la garantiza Firestore (`create` falla si existe) y editar el nombre no cambia la URL. Las temporadas derivan `startYear`/`endYear` de la etiqueta. Sin borrado: se ocultan con `isActive` (borrar con productos asociados se define junto al editor) | Técnica (3.3) |
| 2026-12-07 | **Etapa 3.3b (Productos)**: el producto usa como id su slug (reemplaza el documento `slugs/{slug}` del modelo: `create` ya es atómico). Los talles ya creados nunca se borran, solo se desactivan, porque el libro de inventario los referencia. El stock inicial se registra con `applyStockMovement()` (movimiento `restock`, nota «Stock inicial»), y al editar un producto el stock se conserva dentro de la misma transacción. Un ajuste negativo exige nota. Precio con formato argentino (`45.000,50`). Fotos: 3.3c | Técnica (3.3) |
| 2026-12-07 | **Etapa 3.3c (Fotos)**: las fotos se suben por Server Action con el Admin SDK. Cada archivo se valida por su contenido (no por la extensión), se gira según EXIF, se achica a 1600 px, se convierte a WebP sin metadatos (sin GPS) y se guarda en `products/{slug}/{uuid}.webp` con caché larga. Tope: 10 MB por foto original, 6 por envío, 12 por producto. La lista de fotos cambia en transacción y editar el producto no la reescribe. Se agrega `sharp` como dependencia directa (ya la traía Next). Pendiente para producción: `FIREBASE_STORAGE_BUCKET` real y `next/image` con `remotePatterns` en la tienda | Técnica (3.3) |
| 2026-12-07 | **Etapa 3.4a (Tienda pública)**: inicio, `/catalogo` y ficha `/catalogo/[slug]`. La **búsqueda de texto** (pendiente de 3.2) se resuelve en memoria: se trae el catálogo publicado entero una vez, se cachea (`use cache`, etiqueta `catalog`, 5 min, y se invalida al guardar en el panel) y se filtra sin tildes. Es suficiente para cientos de camisetas; si el catálogo creciera a miles se migra a un servicio de búsqueda. Filtros, orden y página viven en la URL (formulario GET, funciona sin JavaScript). El build **no** lee Firebase: los datos se piden con `connection()` dentro de `Suspense`. Fotos con `next/image` y `remotePatterns` limitado al bucket. Sin selector de talle ni «agregar a la bolsa» hasta la 3.5; «más vendidas» llega con los pedidos (3.6). Limitación conocida: una ficha inexistente muestra el 404 con estado HTTP 200 por el streaming (lleva `noindex`) | Técnica (3.4) |
