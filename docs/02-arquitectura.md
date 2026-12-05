# 02 — Arquitectura propuesta

## 1. Alternativas evaluadas

| Opción | A favor | En contra | Veredicto |
|---|---|---|---|
| **Next.js (App Router) + Supabase** | Una sola app para tienda y panel; renderizado en servidor para SEO; Server Actions para mutaciones seguras; Postgres real con RLS; Auth y Storage incluidos; TypeScript de punta a punta. | Hay que construir la lógica de comercio (carrito, pedidos, stock): es justamente lo que se busca. | **Recomendada** |
| Astro + Supabase | Excelente para páginas de contenido y rendimiento. | El panel es muy interactivo y pide islas por todos lados; quedarían dos estilos de desarrollo distintos. | Descartada |
| React Router v7 (ex Remix) + Supabase | Buen modelo de datos y formularios. | Menor ecosistema y menos ejemplos con Supabase; no aporta nada decisivo sobre Next.js. | Alternativa válida, no preferida |
| Backend de ecommerce headless (Medusa, Saleor) | Carrito, pedidos y pagos resueltos. | Un servidor más que operar y pagar; su admin no cumple el objetivo de diseño propio; sobredimensionado para este catálogo. | Descartada |
| Plataforma SaaS (Tiendanube, Shopify) | Mercado Pago y correos integrados desde el día 1. | Plantillas, comisiones y nada del objetivo de producto propio. | Fuera del objetivo (se menciona para que la decisión sea consciente) |

## 2. Stack recomendado

| Capa | Tecnología | Por qué |
|---|---|---|
| Framework | **Next.js** (versión estable vigente) con App Router y React Server Components | SEO, rendimiento y una base de código para tienda y panel. |
| Lenguaje | **TypeScript** en modo estricto | Tipos compartidos con los tipos generados de la base de datos. |
| Base de datos | **Supabase Postgres** | Relacional, transacciones, funciones SQL y RLS. |
| Autenticación | **Supabase Auth** con `@supabase/ssr` (sesión en cookies) | Login seguro del panel y MFA opcional. |
| Archivos | **Supabase Storage** | Fotos de productos con políticas de escritura solo para el staff. |
| Validación | **Zod** | Un mismo esquema valida en el formulario y en el servidor. |
| Formularios del panel | **React Hook Form** + resolver de Zod | El editor de productos tiene campos dinámicos (talles, fotos); el resto usa formularios nativos con Server Actions. |
| Estilos | **Tailwind CSS** con tokens propios en variables CSS | Sistema de diseño propio, sin plantilla visual. |
| Componentes accesibles | **Radix UI** (primitivas sin estilo), solo para diálogos, menús, selects, pestañas y popovers | Accesibilidad resuelta sin heredar ningún look prefabricado. |
| Estado del carrito | Store mínima en el cliente, persistida en `localStorage` | El carrito es del navegador; precios y stock se revalidan en el servidor. |
| Gráficos del panel | Pocos y simples: SVG propio o una librería liviana (se decide en la etapa del dashboard) | Evitar el look de dashboard genérico y dependencias pesadas. |
| Testing | **Vitest** (lógica), **Playwright** (flujos E2E), tests SQL de RLS | Ver la sección 9. |
| Hosting | **Vercel** (plan Pro) | Integración nativa con Next.js. El plan Hobby no permite uso comercial. |

Dependencias que **no** se agregan sin una necesidad concreta: librerías de animación (CSS alcanza para casi todo), ORMs (el cliente de Supabase más los tipos generados es suficiente), librerías de UI completas y gestores de estado globales.

## 3. Vista general

```
                ┌──────────────────────────── Next.js (Vercel) ────────────────────────────┐
 Cliente ──────▶│  (store)  páginas públicas: RSC + caché por tags (ISR)                  │
 (celular)      │  Server Actions: carrito → checkout → create_order()                    │
                │                                                                         │
 Propietario ──▶│  (admin)  /admin: protegido por proxy + requireStaff() en cada acción   │
                │  Server Actions: CRUD productos, stock, estados de pedido, config       │
                └───────────────┬─────────────────────────────────────┬───────────────────┘
                                │ sesión del usuario (RLS aplica)     │ service role (solo servidor:
                                ▼                                     ▼  cron, webhooks)
                ┌────────────────────────────── Supabase ─────────────────────────────────┐
                │ Postgres: tablas + RLS + funciones transaccionales (create_order, etc.) │
                │ Auth: usuarios del staff (registro público deshabilitado)               │
                │ Storage: bucket product-images (lectura pública, escritura solo staff)  │
                │ pg_cron: vencimiento de pedidos pendientes                              │
                └─────────────────────────────────────────────────────────────────────────┘
```

### Principios
1. **La base de datos es la última línea de defensa.** Aunque una ruta del panel quedara mal protegida, RLS impide que un usuario anónimo escriba.
2. **La lógica crítica es transaccional y vive en Postgres.** Crear pedidos, mover stock y cambiar estados se hace con funciones SQL que bloquean filas y validan todo en una misma transacción.
3. **El servidor de Next.js orquesta.** Las Server Actions validan con Zod, verifican la sesión, llaman a la base y revalidan la caché de las páginas afectadas.
4. **La tienda es mayormente estática.** Catálogo y fichas se cachean y se invalidan por tag cuando el panel cambia un producto (`revalidateTag`). El stock exacto se consulta al agregar al carrito y en el checkout.

## 4. Autenticación y permisos

| Rol | Acceso |
|---|---|
| `anon` (público) | Lectura de productos publicados, variantes activas, imágenes, taxonomías activas, métodos de envío y pago activos y páginas institucionales. Crear pedidos **solo** a través de la función `create_order`. Consultar **su** pedido solo con el token. |
| `staff` | Lectura y escritura de catálogo, stock y pedidos. |
| `owner` | Todo lo de `staff`, más la configuración del negocio y la gestión de usuarios del panel. |

Implementación:
- Supabase Auth con email y contraseña. **Registro público deshabilitado**: los usuarios del panel se crean por invitación.
- La tabla `staff_members` asocia `auth.users` con un rol. Las funciones SQL `is_staff()` e `is_owner()` se usan en todas las políticas RLS.
- **MFA (TOTP)** recomendado para el propietario.
- El `proxy` de Next.js (antes `middleware`) redirige a `/admin/ingresar` sin sesión. Es solo UX: cada Server Action del panel vuelve a verificar con `requireStaff()`.
- La clave `service_role` solo existe en variables de entorno del servidor y se usa para cron y webhooks, nunca en el navegador.
- El panel lleva `noindex` y no aparece en el sitemap.

### Protección del checkout (riesgo propio de este negocio)
Como un pedido pendiente **reserva stock**, alguien podría bloquear el stock con pedidos falsos. Mitigaciones:
- Captcha invisible (Cloudflare Turnstile, gratuito) en la confirmación del pedido.
- Límite de pedidos por IP y por email en una ventana de tiempo.
- Tope de unidades por variante en cada pedido.
- Vencimiento automático de las reservas.

## 5. Estrategia de imágenes

1. **Formato de origen**: fotos verticales 4:5 (el mismo formato del feed de Instagram, así una sola sesión de fotos sirve para los dos canales).
2. **Subida**: el navegador redimensiona a un máximo de 2000 px y comprime antes de subir (clave para subir desde el celular). La Server Action valida el permiso y emite una URL de subida firmada; el archivo va directo a Storage.
3. **Almacenamiento**: bucket `product-images`, ruta `products/{product_id}/{uuid}.webp`. Lectura pública y escritura o borrado solo para staff (RLS sobre `storage.objects`).
4. **Metadatos** en la tabla `product_images`: orden, portada, texto alternativo, dimensiones y un placeholder de baja resolución para evitar saltos de layout.
5. **Entrega**: `next/image` con tamaños responsivos y AVIF/WebP. Si el volumen crece, se puede mover la optimización a las transformaciones de Supabase o a un CDN de imágenes sin tocar el modelo.
6. **Borrado**: al eliminar una foto se borra el objeto de Storage. Al archivar un producto se conservan sus fotos.

## 6. Estructura de carpetas

Organización **por dominio (feature-first)**: cada módulo contiene sus componentes, consultas, acciones, esquemas y tipos. `app/` solo compone rutas.

```
storeretrofutbol/
├── docs/                          # esta documentación
├── supabase/
│   ├── migrations/                # esquema versionado (SQL)
│   ├── tests/                     # tests de RLS y funciones
│   └── seed.sql                   # SOLO desarrollo, datos marcados como prueba
├── public/
└── src/
    ├── app/
    │   ├── (store)/               # tienda pública
    │   │   ├── page.tsx           # inicio
    │   │   ├── camisetas/         # catálogo y /camisetas/[slug]
    │   │   ├── checkout/
    │   │   ├── pedido/[token]/    # seguimiento privado
    │   │   ├── ayuda/[slug]/      # envíos, cambios, preguntas frecuentes, talles
    │   │   ├── contacto/
    │   │   └── arrepentimiento/
    │   ├── admin/
    │   │   ├── ingresar/
    │   │   └── (panel)/           # layout protegido
    │   │       ├── page.tsx       # dashboard
    │   │       ├── productos/
    │   │       ├── pedidos/
    │   │       ├── inventario/
    │   │       ├── catalogo/      # categorías, equipos, temporadas, marcas, talles
    │   │       └── configuracion/
    │   ├── api/                   # solo webhooks y cron (p. ej. mercadopago)
    │   ├── sitemap.ts
    │   └── robots.ts
    ├── features/
    │   ├── catalog/               # consultas públicas, filtros, búsqueda
    │   ├── product-admin/         # editor, imágenes, variantes
    │   ├── cart/
    │   ├── checkout/
    │   ├── orders/
    │   ├── inventory/
    │   ├── dashboard/
    │   ├── taxonomies/
    │   ├── settings/
    │   └── auth/
    │       └── (cada feature) components/ · queries.ts · actions.ts · schemas.ts · types.ts
    ├── components/
    │   ├── ui/                    # design system: Button, Field, Sheet, Badge…
    │   └── layout/                # shells de tienda y panel
    ├── lib/
    │   ├── supabase/              # server.ts, browser.ts, service.ts (solo servidor)
    │   ├── format/                # moneda ARS, fechas
    │   └── env.ts                 # variables de entorno validadas con Zod
    └── styles/
        └── tokens.css             # tokens primitivos → semánticos
```

Convenciones: archivos de menos de unas 200 líneas, `server-only` en todo módulo que use secretos, consultas separadas de los componentes y ninguna lógica de negocio en `app/`.

## 7. Integraciones futuras (se dejan preparadas, no se simulan)

| Integración | Preparación en el modelo | Cuándo |
|---|---|---|
| **Mercado Pago** (Checkout Pro) | Tabla `payments` separada del pedido; endpoint de webhook con validación de firma e idempotencia; estado del pago independiente del estado logístico. | **MVP**: antes del lanzamiento abierto (D2) |
| Transferencia bancaria | Real desde el MVP: datos en la configuración y confirmación manual en el panel. | MVP |
| **Correo Argentino** (decidido, D3) | `shipping_methods` con tipo y reglas de precio; `orders` guarda transportista y seguimiento. En el MVP, tarifas configuradas en el panel y seguimiento cargado a mano. Luego: cotización automática por código postal con la API de Correo Argentino (evaluar). | MVP manual · API post-MVP |
| Otros transportes (Andreani, OCA o agregadores) | El mismo modelo admite sumar transportistas. | Si el negocio lo necesita |
| **Retiro en persona** (decidido, D3) | Tipo de método de envío `pickup` con dirección o zona y horarios. | MVP |
| WhatsApp | Links `wa.me` con mensaje prearmado (consulta, pedido, comprobante). Sin la API de WhatsApp Business al principio. | MVP |
| Email transaccional (Resend u otro) | Eventos de pedido como disparadores. | MVP o post-MVP (D6) |
| Facturación electrónica ARCA | `orders` admite datos fiscales opcionales; la integración se hace por web service o un proveedor. | Post-MVP |
| Catálogo de Meta / Instagram | Feed de productos generado desde la base de datos. | Post-MVP |
| Analítica | Analítica sin cookies al inicio; Meta Pixel solo con consentimiento. | MVP básico |

## 8. Entornos y costos estimados

| Entorno | Detalle |
|---|---|
| Local | Supabase CLI con Docker (instalado en esta máquina) + `next dev`. Las migraciones se versionan en Git. |
| Preview | Cada rama obtiene una URL de Vercel conectada a un proyecto Supabase de desarrollo. |
| Producción | Proyecto Supabase propio, con backups y sin datos de prueba. |

Costos aproximados (verificar al contratar): Supabase Pro ~US$25/mes (backups diarios y sin pausa por inactividad), Vercel Pro ~US$20/mes y dominio `.com.ar` (anual, en NIC Argentina). Turnstile y un plan inicial de email suelen ser gratuitos a este volumen. Para lanzar más barato existe la alternativa Cloudflare + OpenNext, a cambio de más configuración.

## 9. Estrategia de calidad (se aplica desde la etapa 3)

- **Unit (Vitest)**: cálculo de totales, descuentos, reglas de transición de estados y esquemas Zod.
- **Base de datos**: tests de RLS ("anon no puede escribir en products", "anon no lee pedidos ajenos") y de las funciones (`create_order` con stock insuficiente, concurrencia sobre la última unidad).
- **E2E (Playwright)**: compra completa en el celular; alta de producto con fotos y talles; ciclo de vida de un pedido.
- **Visual y UX**: capturas en 375, 768, 1024 y 1440 px con el navegador integrado; auditorías con las skills `impeccable` (audit/critique) y `web-design-guidelines`.
- **Rendimiento**: Lighthouse y Core Web Vitals en catálogo y ficha.
