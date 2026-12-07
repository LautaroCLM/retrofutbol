# 02 — Arquitectura propuesta

> **Cambio de decisión (2026-12-06):** la Etapa 1 recomendó Supabase (Postgres). A pedido del usuario se pasó a **Firebase** (Firestore, Auth y Storage) antes de implementar el catálogo, cuando el costo de cambiar era mínimo. Las secciones de abajo ya reflejan Firebase; la comparación original de la sección 1 se conserva como registro de las alternativas. Ver el registro en [`06-decisiones.md`](06-decisiones.md).

## 1. Alternativas evaluadas

| Opción | A favor | En contra | Veredicto |
|---|---|---|---|
| **Next.js (App Router) + Firebase** | Una sola app para tienda y panel; renderizado en servidor para SEO; Server Actions para mutaciones seguras; Firestore con transacciones, Auth y Storage incluidos; emuladores locales sin Docker; plan gratuito generoso. | Sin SQL: no hay consultas relacionales ni funciones en la base, así que la lógica transaccional vive en el servidor; la búsqueda de texto y algunos reportes se resuelven aparte. Hay que construir la lógica de comercio (carrito, pedidos, stock): es justamente lo que se busca. | **Elegida (2026-12-06)** |
| Next.js (App Router) + Supabase | Postgres real con RLS y funciones transaccionales; consultas relacionales y reportes directos. | Requiere Docker en local (la máquina de desarrollo no lo sostiene con comodidad). | Recomendada en la Etapa 1; reemplazada por Firebase |
| Astro + Supabase | Excelente para páginas de contenido y rendimiento. | El panel es muy interactivo y pide islas por todos lados; quedarían dos estilos de desarrollo distintos. | Descartada |
| React Router v7 (ex Remix) + Supabase | Buen modelo de datos y formularios. | Menor ecosistema y menos ejemplos con Supabase; no aporta nada decisivo sobre Next.js. | Alternativa válida, no preferida |
| Backend de ecommerce headless (Medusa, Saleor) | Carrito, pedidos y pagos resueltos. | Un servidor más que operar y pagar; su admin no cumple el objetivo de diseño propio; sobredimensionado para este catálogo. | Descartada |
| Plataforma SaaS (Tiendanube, Shopify) | Mercado Pago y correos integrados desde el día 1. | Plantillas, comisiones y nada del objetivo de producto propio. | Fuera del objetivo (se menciona para que la decisión sea consciente) |

## 2. Stack recomendado

| Capa | Tecnología | Por qué |
|---|---|---|
| Framework | **Next.js** (versión estable vigente) con App Router y React Server Components | SEO, rendimiento y una base de código para tienda y panel. |
| Lenguaje | **TypeScript** en modo estricto | Tipos derivados de los esquemas Zod, que también validan lo que se escribe. |
| Base de datos | **Cloud Firestore** (Admin SDK desde el servidor) | Documentos con transacciones; reglas de seguridad como segunda barrera. |
| Autenticación | **Firebase Auth** (email y contraseña) con cookie de sesión del Admin SDK | Login seguro del panel; el rol viaja como *custom claim*. MFA opcional (pendiente). |
| Archivos | **Cloud Storage for Firebase** | Fotos de productos con reglas de escritura solo para el staff. |
| Validación | **Zod** | Un mismo esquema valida en el formulario y en el servidor. |
| Formularios del panel | **React Hook Form** + resolver de Zod | El editor de productos tiene campos dinámicos (talles, fotos); el resto usa formularios nativos con Server Actions. |
| Estilos | **Tailwind CSS** con tokens propios en variables CSS | Sistema de diseño propio, sin plantilla visual. |
| Componentes accesibles | **Radix UI** (primitivas sin estilo), solo para diálogos, menús, selects, pestañas y popovers | Accesibilidad resuelta sin heredar ningún look prefabricado. |
| Estado del carrito | Store mínima en el cliente, persistida en `localStorage` | El carrito es del navegador; precios y stock se revalidan en el servidor. |
| Gráficos del panel | Pocos y simples: SVG propio o una librería liviana (se decide en la etapa del dashboard) | Evitar el look de dashboard genérico y dependencias pesadas. |
| Testing | **Vitest** (lógica y reglas de seguridad contra los emuladores), **Playwright** (flujos E2E) | Ver la sección 9. |
| Hosting | **Vercel** (plan Pro) | Integración nativa con Next.js. El plan Hobby no permite uso comercial. |

Dependencias que **no** se agregan sin una necesidad concreta: librerías de animación (CSS alcanza para casi todo), ORMs (el Admin SDK de Firebase más los esquemas Zod es suficiente), librerías de UI completas y gestores de estado globales.

## 3. Vista general

```
                ┌──────────────────────────── Next.js (Vercel) ────────────────────────────┐
 Cliente ──────▶│  (store)  páginas públicas: RSC + caché por tags (ISR)                  │
 (celular)      │  Server Actions: carrito → checkout → createOrder()                    │
                │                                                                         │
 Propietario ──▶│  (admin)  /admin: protegido por proxy + requireStaff() en cada acción   │
                │  Server Actions: CRUD productos, stock, estados de pedido, config       │
                └───────────────┬─────────────────────────────────────┬───────────────────┘
                                │ Admin SDK (solo servidor: ignora las reglas;        │ cron, webhooks
                                ▼ por eso valida y autoriza el código)                ▼
                ┌────────────────────────────── Firebase ─────────────────────────────────┐
                │ Firestore: documentos + reglas + transacciones (createOrder, stock, etc.)│
                │ Auth: usuarios del staff, rol como custom claim (sin registro público)   │
                │ Storage: products/{id}/ (lectura pública, escritura solo staff)          │
                │ Vercel Cron → /api/cron: vencimiento de pedidos pendientes               │
                └──────────────────────────────────────────────────────────────────────────┘
```

### Principios
1. **Las reglas de seguridad bloquean toda escritura desde el navegador.** Nadie escribe en Firestore ni en los pedidos desde el cliente: ni el público ni el staff. Toda mutación pasa por el servidor. El Admin SDK ignora las reglas, así que la autorización del servidor (`requireStaff()`) y la validación (Zod) son la barrera real; las reglas protegen contra el uso directo de la clave web pública, que cualquiera puede ver en el navegador.
2. **La lógica crítica es transaccional.** Crear pedidos, mover stock y cambiar estados se hace con transacciones de Firestore (lectura y escritura atómicas con reintento ante conflicto), en un módulo único por dominio y con pruebas de concurrencia.
3. **El servidor de Next.js orquesta.** Las Server Actions validan con Zod, verifican la sesión, escriben con el Admin SDK y revalidan la caché de las páginas afectadas.
4. **La tienda es mayormente estática.** Catálogo y fichas se cachean y se invalidan por tag cuando el panel cambia un producto (`revalidateTag`). El stock exacto se consulta al agregar al carrito y en el checkout.

## 4. Autenticación y permisos

| Rol | Acceso |
|---|---|
| Público (sin sesión) | Lectura de productos publicados, taxonomías activas, métodos de envío y pago activos y páginas institucionales. Crear pedidos **solo** a través de la Server Action `createOrder`. Consultar **su** pedido solo con el token. |
| `staff` | Lectura y escritura de catálogo, stock y pedidos. |
| `owner` | Todo lo de `staff`, más la configuración del negocio y la gestión de usuarios del panel. |

Implementación:
- Firebase Auth con email y contraseña. **No hay pantalla de registro**: el staff se da de alta con `npm run staff:create` o, más adelante, desde el panel (solo el propietario). La clave web de Firebase es pública, así que alguien podría crear una cuenta de Auth por su cuenta; esa cuenta **no tiene rol**, y sin el *custom claim* `role` no entra al panel ni lee ni escribe nada. Se desactiva además el alta de usuarios en la consola de Firebase (Identity Platform) antes del lanzamiento.
- El rol (`owner` o `staff`) es un *custom claim* del usuario, fijado solo por el servidor. Las reglas de Firestore y Storage y `requireStaff()` / `requireOwner()` lo leen del token. La cookie de sesión se verifica en cada página y acción (firma, vencimiento y revocación), y siempre debe quedar al menos un propietario.
- **MFA** recomendado para el propietario: queda pendiente (requiere Identity Platform y un flujo de verificación propio, porque el ingreso se hace en el servidor).
- El `proxy` de Next.js (antes `middleware`) redirige a `/admin/ingresar` sin sesión. Es solo UX (solo comprueba que exista la cookie): cada página y Server Action del panel vuelve a verificar con `requireStaff()`.
- La cuenta de servicio de Firebase (`FIREBASE_SERVICE_ACCOUNT_JSON`) solo existe en variables de entorno del servidor, nunca en el navegador. Los emuladores aceptan tokens sin firma: el código se niega a arrancar si detecta uno activo en producción.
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
3. **Almacenamiento**: Cloud Storage, ruta `products/{product_id}/{uuid}.webp`. Lectura pública y escritura o borrado solo para staff, con tope de 5 MiB y solo imágenes (reglas de Storage).
4. **Metadatos** dentro del documento del producto (`images`): orden (la primera es la portada), texto alternativo, dimensiones y un placeholder de baja resolución para evitar saltos de layout.
5. **Entrega**: `next/image` con tamaños responsivos y AVIF/WebP. Si el volumen crece, se puede mover la optimización a un CDN de imágenes sin tocar el modelo.
6. **Borrado**: al eliminar una foto se borra el objeto de Storage. Al archivar un producto se conservan sus fotos.

## 6. Estructura de carpetas

Organización **por dominio (feature-first)**: cada módulo contiene sus componentes, consultas, acciones, esquemas y tipos. `app/` solo compone rutas.

```
storeretrofutbol/
├── docs/                          # esta documentación
├── firebase/
│   ├── firestore.rules            # reglas de Firestore (versionadas)
│   ├── storage.rules              # reglas de Storage
│   ├── firestore.indexes.json
│   └── tests/                     # tests de reglas contra los emuladores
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
    │   ├── firebase/              # admin.ts, identity.ts (solo servidor)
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
| Local | Emuladores de Firebase (Auth, Firestore y Storage; requieren Java, no Docker) + `next dev`. Las reglas se versionan en Git. Proyecto `demo-*`: no toca ningún servicio real. |
| Preview | Cada rama obtiene una URL de Vercel conectada a un proyecto Firebase de desarrollo. |
| Producción | Proyecto Firebase propio, con exportaciones programadas de Firestore y sin datos de prueba. |

Costos aproximados (verificar al contratar): Firebase en plan Blaze (pago por uso; el nivel gratuito de Firestore y Auth suele alcanzar a este volumen, pero Storage y las funciones de servidor requieren el plan con tarjeta), Vercel Pro ~US$20/mes y dominio `.com.ar` (anual, en NIC Argentina). Turnstile y un plan inicial de email suelen ser gratuitos a este volumen. Para lanzar más barato existe la alternativa Cloudflare + OpenNext, a cambio de más configuración.

## 9. Estrategia de calidad (se aplica desde la etapa 3)

- **Unit (Vitest)**: cálculo de totales, descuentos, reglas de transición de estados y esquemas Zod.
- **Reglas de seguridad**: tests contra los emuladores ("el público no puede escribir en products", "no lee pedidos ajenos", "una cuenta sin rol no entra") y de las transacciones (`createOrder` con stock insuficiente, concurrencia sobre la última unidad).
- **E2E (Playwright)**: compra completa en el celular; alta de producto con fotos y talles; ciclo de vida de un pedido.
- **Visual y UX**: capturas en 375, 768, 1024 y 1440 px con el navegador integrado; auditorías con las skills `impeccable` (audit/critique) y `web-design-guidelines`.
- **Rendimiento**: Lighthouse y Core Web Vitals en catálogo y ficha.
