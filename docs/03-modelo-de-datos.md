# 03 — Modelo de datos (Cloud Firestore)

> **Reescrito el 2026-12-06** al pasar de Supabase (Postgres) a Firebase. Cambia la forma, no el negocio: las entidades, los estados y las reglas son las mismas que se aprobaron en la Etapa 1. Convenciones: documentos con id legible o generado, campos en inglés `camelCase` (consistencia con el código), textos visibles en español, fechas como `Timestamp`, dinero como número en pesos (ARS) con hasta dos decimales.

Firestore no tiene esquema, claves foráneas ni restricciones: **lo que antes hacían los `CHECK`, las claves y los triggers lo hacen los esquemas Zod** (`src/features/catalog/schemas/`) en cada Server Action, y las transacciones del servidor. Las reglas de seguridad (`firebase/firestore.rules`) son una segunda barrera para el acceso directo desde el navegador.

## 1. Mapa de colecciones

```
categories/{id}  teams/{id}  seasons/{id}  brands/{id}  sizes/{id}  sizeCharts/{id}
products/{id}                      ← incluye variants[] e images[]
inventoryMovements/{id}            ← libro de movimientos, solo inserción
customers/{id}
orders/{id}                        ← incluye items[]
orders/{id}/statusHistory/{id}
orders/{id}/payments/{id}
withdrawalRequests/{id}   stockAlerts/{id}
shippingMethods/{id}   pages/{slug}
settings/store   settings/bankTransfer
counters/orders                    ← siguiente número de pedido
```

## 2. Catálogo

- **`categories`**: `name, slug, description, parentId, sortOrder, showInNav, isActive`. Ejemplos: Clubes argentinos, Selecciones, Clubes de Europa, Mundiales. Un nivel de subcategoría, solo si hace falta.
- **`teams`**: `name, slug, shortName, kind ('club' | 'national_team'), country, isActive`.
- **`seasons`**: `label ('1986', '1993/94'), startYear, endYear, decade`. La década (`1980`) se calcula al guardar y alimenta el filtro "Por época".
- **`brands`**: `name, slug, isActive`.
- **`sizes`**: `label ('S', 'XL', '10 años'), group ('adult' | 'kid'), sortOrder`. Los talles son una colección y no texto libre, así el filtro y el orden son consistentes.
- **`collections`** (colecciones armadas a mano, p. ej. «México 86»): `name, description, productIds[] (en el orden elegido), sortOrder, isActive`. El id es el slug y no cambia.
- **`sizeCharts`**: `name, rows [{ sizeId, chestCm, lengthCm }], notes`. Como el negocio vende reediciones nuevas (D1), las medidas dependen del molde y no de la prenda.

### `products`

| Campo | Nota |
|---|---|
| `slug` | único, ej. `boca-juniors-1981-titular`. Es también el id del documento: la unicidad la garantiza `create` de Firestore, sin colección aparte |
| `name, description, features[]` | descripción en markdown; `features` son viñetas |
| `categoryId, teamId, seasonId, brandId` | referencias por id; `teamId`, `seasonId` y `brandId` admiten `null` |
| `kitType` | `home`, `away`, `third`, `goalkeeper`, `training`, `other` |
| `sizeChartId` | guía de talles del molde, o `null` |
| `price`, `compareAtPrice` | si `compareAtPrice` > `price`, el producto está "en oferta" |
| `status` | `draft`, `published`, `archived` |
| `isFeatured, featuredOrder, isNew` | destacados y marca manual "Nuevo" |
| `lowStockThreshold` | `null` usa el valor global |
| `seoTitle, seoDescription` | `null` genera el valor automáticamente |
| `publishedAt, archivedAt, createdAt, updatedAt` | los fija el servidor |
| **`variants[]`** | talles: `id, sizeId, optionLabel, sku, priceOverride, stock, isActive` |
| **`images[]`** | fotos: `id, storagePath, alt, sortOrder, width, height, blurDataUrl`; la primera es la portada |
| denormalizados | `teamName, seasonLabel, decade, brandName, categorySlug, totalStock, minPrice` para listar y filtrar sin combinar colecciones |

**Por qué los talles viven dentro del producto.** Un producto tiene unos 6 a 12 talles; guardarlos en el mismo documento hace que la ficha cueste **una** lectura (cada lectura se factura) y que descontar stock sea una transacción sobre un solo documento. Si un producto llegara a superar los límites de Firestore (1 MiB por documento) se pasaría a subcolección, sin cambiar la API del módulo. `stock` **no se edita desde el formulario**: solo lo modifican las funciones de inventario.

## 3. Inventario

### `inventoryMovements` (libro, solo inserción)
`productId, variantId, kind, quantity (con signo), stockAfter, orderId, note, createdBy, createdAt`

`kind`: `restock` (entrada), `sale_reservation` (reserva por pedido), `reservation_release` (liberación por cancelación o vencimiento), `adjustment` (ajuste manual, con `note` obligatoria), `return` (devolución).

El stock del talle es una caché del libro. **Toda modificación pasa por `applyStockMovement()`**, que en una transacción verifica que el stock no quede negativo, actualiza el talle dentro del producto y agrega el movimiento.

## 4. Clientes y pedidos

- **`customers`**: `email (normalizado; también es el id), fullName, phone`. Invitados agrupados por email; sin login en el MVP.
- **`orders`**: `number ('TRF-000123', de counters/orders), accessToken (aleatorio, para /pedido/[token]), customerId + contactName/Email/Phone, status, paymentMethod, shippingMethodId + shippingSnapshot, shippingAddress, subtotal, discountTotal, shippingTotal, total, customerNotes, internalNotes, carrier, trackingCode, trackingUrl, expiresAt, paidAt, shippedAt, deliveredAt, cancelledAt`, y **`items[]`**: `variantId, productId, productName, variantLabel, unitPrice, quantity, lineTotal, imagePath` (todo copiado al momento de la compra).
  - `status`: `pending_payment`, `paid`, `preparing`, `shipped`, `ready_for_pickup`, `delivered`, `cancelled`.
  - `paymentMethod`: `bank_transfer`, `cash_on_pickup`, `mercadopago` (futuro).
- **`orders/{id}/statusHistory`**: `fromStatus, toStatus, note, changedBy, createdAt`.
- **`orders/{id}/payments`** (preparada para Mercado Pago): `provider ('manual' | 'mercadopago'), method, status ('pending' | 'approved' | 'rejected' | 'refunded'), amount, providerPaymentId, rawPayload`. En el MVP, marcar un pedido como pagado crea un pago manual aprobado.
- **`withdrawalRequests`** (botón de arrepentimiento): `code, orderNumber, fullName, email, phone, reason, status, createdAt`.
- **`stockAlerts`** («Avisame cuando vuelva»): `productId, productName, variantId, sizeLabel, email, status ('pending' | 'notified'), ipHash, createdAt, notifiedAt, notifiedBy`. El id es una huella de producto + talle + email, así pedirlo dos veces no duplica. Solo se acepta para talles publicados y sin stock. Al reponer un talle que estaba en 0 se envía el email y se marca `notified` solo si salió; sin Resend quedan pendientes y el equipo los ve en *Stock → Avisos de reposición*. El email se usa únicamente para ese aviso.

## 5. Configuración y contenido

- **`settings/store`** (documento único): nombre comercial, email, WhatsApp, teléfono, retiro, redes, umbral global de stock bajo, horas de reserva y descuento por transferencia (%).
- **`settings/bankTransfer`**: titular, banco, alias, CBU y CUIT. Se muestran al cliente **solo** en la confirmación de su pedido.
- **`shippingMethods`**: `name, kind ('shipping' | 'pickup'), description, price, freeOverAmount, etaText, isActive, sortOrder`.
- **`pages`**: `slug (id), title, body (markdown), isPublished`. Envíos, cambios, preguntas frecuentes, talles, términos y privacidad.
- **Staff**: no es una colección. Es una cuenta de Firebase Auth con el *custom claim* `role` (`owner` | `staff`), fijado solo por el servidor.

## 6. Operaciones transaccionales (servidor)

Viven en `src/features/*/` como funciones que usan el Admin SDK. Cada una corre en una transacción de Firestore.

| Función | Qué garantiza |
|---|---|
| `createOrder(payload)` | Lee los productos y verifica el stock, **recalcula los precios desde la base** (nunca confía en el cliente), aplica envío y descuento según la configuración, y en una transacción descuenta el stock, escribe el pedido, los movimientos y el cliente. Devuelve número y token. Es la **única** vía para que el público cree un pedido. |
| `applyStockMovement(...)` | Inserta el movimiento y actualiza el stock sin permitir valores negativos. |
| `transitionOrderStatus(order, to, note)` | Valida la transición permitida, registra el historial y, si es `cancelled`, libera la reserva. |
| `expirePendingOrders()` | La invoca Vercel Cron cada 15 minutos sobre `/api/cron/...` (protegido con un secreto): cancela los pedidos vencidos y libera el stock. |

## 7. Permisos

Las **reglas** (`firebase/firestore.rules`, `firebase/storage.rules`) cubren solo el acceso directo desde el navegador. Toda escritura es del servidor.

| Colección | Público (navegador) | Staff y propietario (navegador) | Servidor (Admin SDK) |
|---|---|---|---|
| `products` | lee los `published` | lee todos | todo, tras `requireStaff()` |
| `categories`, `teams`, `brands` | leen las `isActive` | leen todas | ídem |
| `seasons`, `sizes`, `sizeCharts` | leen | leen | ídem |
| `orders`, `customers`, `inventoryMovements`, `settings`, `withdrawalRequests`, etc. | **nada** | **nada** | todo, con la autorización de cada acción (configuración y usuarios: solo `requireOwner()`) |
| Storage `products/**` | lee | sube, reemplaza y borra (solo imágenes, hasta 5 MiB) | todo |

El pedido propio se lee por token desde una Server Action. `withdrawalRequests` lo crea el servidor con límite de frecuencia por IP y email.

## 8. Índices, búsqueda y métricas

- **Índices compuestos** en `firebase/firestore.indexes.json`, según las consultas del catálogo (por `status` + categoría, equipo, década, marca y orden de publicación). Se definen en la 3.4 junto con los filtros.
- **Búsqueda de texto**: Firestore no la ofrece. Con un catálogo de cientos de productos, el servidor carga el listado liviano (cacheado) y filtra en memoria con normalización sin tildes. Si el catálogo crece, se evalúa un buscador externo. Decisión pendiente en la 3.4.
- **Listado del catálogo**: los campos denormalizados del producto sirven de "vista" (`product_listing`); se mantienen en cada guardado.
- **Más vendidos y dashboard**: contadores por producto actualizados dentro de la transacción de `createOrder`, y consultas de agregación (`count`, `sum`) de Firestore para ventas por período. Sin data warehouse.
