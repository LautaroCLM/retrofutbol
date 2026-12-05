# 03 — Modelo inicial de base de datos (PostgreSQL / Supabase)

Modelo inicial para validar, no el SQL definitivo. Convenciones: claves `uuid`, `created_at` y `updated_at` en todas las tablas, nombres en inglés en la base (consistencia con el código) y textos visibles en español. Dinero en `numeric(12,2)` (ARS).

## 1. Diagrama de relaciones

```mermaid
erDiagram
    categories ||--o{ products : agrupa
    teams ||--o{ products : ""
    seasons ||--o{ products : ""
    brands ||--o{ products : ""
    size_charts ||--o{ products : ""
    products ||--o{ product_images : tiene
    products ||--o{ product_variants : tiene
    sizes ||--o{ product_variants : ""
    product_variants ||--o{ inventory_movements : registra
    customers ||--o{ orders : realiza
    orders ||--o{ order_items : contiene
    product_variants ||--o{ order_items : ""
    orders ||--o{ order_status_history : ""
    orders ||--o{ payments : ""
    shipping_methods ||--o{ orders : ""
    orders ||--o{ inventory_movements : origina
```

## 2. Catálogo

### `categories`
`id, name, slug (único), description, parent_id (null), sort_order, show_in_nav, is_active`
Ejemplos: Clubes argentinos, Selecciones, Clubes de Europa, Mundiales. Se admite un nivel de subcategoría, pero no se usará si no hace falta.

### `teams`
`id, name, slug, short_name, kind ('club' | 'national_team'), country, is_active`

### `seasons`
`id, label ('1986', '1993/94'), start_year, end_year (null), decade (generada: 1980)`
La década alimenta el filtro "Por época", propio de una tienda retro.

### `brands`
`id, name, slug, is_active` — Adidas, Le Coq Sportif, Topper, Umbro, Kappa, Puma, Penalty, etc.

### `sizes`
`id, label ('S', 'M', 'XL', '10 años'), group ('adulto' | 'niño'), sort_order`
Los talles son una tabla y no un texto libre, así el filtro y el orden de visualización son consistentes.

### `size_charts` (guías de talles)
`id, name ('Molde retro adulto', 'Molde niño'), rows jsonb ([{ size_id, chest_cm, length_cm }]), notes`
Como el negocio vende reediciones nuevas (D1), las medidas dependen del molde y no de cada prenda: se cargan una vez y se asignan a muchos productos.

### `products`
| Columna | Tipo | Nota |
|---|---|---|
| `id, slug` | uuid, text único | slug: `boca-juniors-1981-titular` |
| `name` | text | |
| `description` | text (markdown) | |
| `features` | text[] | viñetas de características |
| `category_id, team_id, season_id, brand_id` | FK | `team`, `season` y `brand` admiten null para casos especiales |
| `kit_type` | enum | `home`, `away`, `third`, `goalkeeper`, `training`, `other` |
| `size_chart_id` | FK null | guía de talles del molde (ver `size_charts`) |
| `price` | numeric | precio de venta |
| `compare_at_price` | numeric null | precio anterior; si es mayor que `price`, el producto está "en oferta" |
| `status` | enum | `draft`, `published`, `archived` |
| `is_featured, featured_order` | bool, int | |
| `is_new` | bool | marca manual "Nuevo" |
| `low_stock_threshold` | int null | null usa el valor global |
| `seo_title, seo_description` | text null | null genera el valor automáticamente |
| `search_vector` | tsvector generado | nombre, equipo, temporada, marca y características; `unaccent` + configuración en español |
| `published_at, archived_at` | timestamptz | "novedades" ordena por `published_at` |

### `product_variants`
| Columna | Nota |
|---|---|
| `id, product_id, size_id` | |
| `option_label` | text null. Segunda dimensión opcional ("Manga larga"). Único por `(product_id, size_id, option_label)` |
| `sku` | único |
| `price_override` | null usa el precio del producto |
| `stock` | int `>= 0`. **Solo lo modifican las funciones de inventario**, nunca un UPDATE directo |
| `is_active` | |

### `product_images`
`id, product_id, storage_path, alt, sort_order, is_cover, width, height, blur_data_url`

## 3. Inventario

### `inventory_movements` (libro de movimientos, solo inserción)
| Columna | Nota |
|---|---|
| `variant_id` | |
| `kind` | enum: `restock` (entrada), `sale_reservation` (reserva por pedido), `reservation_release` (liberación por cancelación o vencimiento), `adjustment` (ajuste manual), `return` (devolución) |
| `quantity` | int con signo (+ entra, − sale) |
| `stock_after` | stock resultante, para auditar sin recalcular |
| `order_id` | null si no viene de un pedido |
| `note` | obligatoria en `adjustment` |
| `created_by` | usuario del staff o null (sistema) |

El stock de la variante es una caché del libro: toda modificación pasa por `apply_stock_movement()`, que inserta el movimiento y actualiza `product_variants.stock` en la misma transacción.

## 4. Clientes y pedidos

### `customers`
`id, email (único, normalizado), full_name, phone, created_at`
Clientes invitados que se agrupan por email. No tienen login en el MVP.

### `orders`
| Columna | Nota |
|---|---|
| `number` | serie legible: `TRF-000123` |
| `access_token` | token aleatorio para `/pedido/[token]` |
| `customer_id` + `contact_name, contact_email, contact_phone` | copia de los datos de contacto |
| `status` | enum: `pending_payment`, `paid`, `preparing`, `shipped`, `ready_for_pickup`, `delivered`, `cancelled` |
| `payment_method` | enum: `bank_transfer`, `cash_on_pickup`, `mercadopago` (futuro) |
| `shipping_method_id` + `shipping_snapshot` | jsonb: nombre, tipo y costo al momento de la compra |
| `shipping_address` | jsonb: calle, número, piso, ciudad, provincia, código postal y referencias |
| `subtotal, discount_total, shipping_total, total` | calculados por el servidor |
| `customer_notes, internal_notes` | |
| `carrier, tracking_code, tracking_url` | |
| `expires_at` | vencimiento de la reserva si sigue pendiente |
| `paid_at, shipped_at, delivered_at, cancelled_at` | |

### `order_items`
`id, order_id, variant_id, product_id, product_name, variant_label, unit_price, quantity, line_total, image_path`
Todo copiado al momento de la compra.

### `order_status_history`
`id, order_id, from_status, to_status, note, changed_by, created_at`

### `payments` (preparada para Mercado Pago)
`id, order_id, provider ('manual' | 'mercadopago'), method, status ('pending' | 'approved' | 'rejected' | 'refunded'), amount, provider_payment_id, raw_payload jsonb, created_at`
En el MVP, marcar un pedido como pagado crea un `payment` manual aprobado.

### `withdrawal_requests` (botón de arrepentimiento)
`id, code, order_number, full_name, email, phone, reason, status, created_at`

## 5. Configuración y contenido

- **`store_settings`** (una sola fila): nombre comercial, email, WhatsApp, teléfono, dirección o zona de retiro, redes sociales (`jsonb`), umbral global de stock bajo, horas de reserva de pedidos y descuento por transferencia (%).
- **`bank_transfer_settings`**: titular, banco, alias, CBU y CUIT. Se muestran al cliente **solo** en la confirmación de su pedido.
- **`shipping_methods`**: `name, kind ('shipping' | 'pickup'), description, price, free_over_amount, eta_text, is_active, sort_order`.
- **`pages`**: `slug, title, body (markdown), is_published`. Envíos, cambios, preguntas frecuentes, talles, términos y privacidad.
- **`staff_members`**: `user_id (FK auth.users), role ('owner' | 'staff'), display_name`.

## 6. Funciones transaccionales (Postgres)

| Función | Qué garantiza |
|---|---|
| `create_order(payload)` | `SECURITY DEFINER`. Bloquea las variantes (`FOR UPDATE`), verifica el stock, **recalcula los precios desde la base**, aplica el costo de envío y el descuento según la configuración, crea el cliente, el pedido, los ítems y las reservas de stock en una transacción. Devuelve el número y el token. Es la única vía de escritura para `anon`. |
| `apply_stock_movement(variant, qty, kind, note, order)` | Inserta el movimiento y actualiza el stock sin permitir valores negativos. |
| `transition_order_status(order, to, note)` | Valida la transición permitida, registra el historial y, si es `cancelled`, libera la reserva. |
| `expire_pending_orders()` | Ejecutada por `pg_cron` cada 15 minutos: cancela los pedidos vencidos y libera el stock. |
| `is_staff()`, `is_owner()` | Usadas en las políticas RLS. |

## 7. Políticas RLS (resumen)

| Tabla | anon | staff | owner |
|---|---|---|---|
| `products`, `product_variants`, `product_images` | SELECT de publicados o activos | todo | todo |
| `categories`, `teams`, `seasons`, `brands`, `sizes` | SELECT de activos | todo | todo |
| `orders`, `order_items`, `customers`, `payments` | ninguno (el pedido propio se lee por token desde una función del servidor) | todo | todo |
| `inventory_movements`, `order_status_history` | ninguno | SELECT + INSERT vía funciones | ídem |
| `store_settings`, `shipping_methods`, `pages` | SELECT de lo público | SELECT | todo |
| `bank_transfer_settings` | ninguno | SELECT | todo |
| `staff_members` | ninguno | SELECT propio | todo |
| `withdrawal_requests` | INSERT con límite de frecuencia | SELECT y UPDATE | todo |

## 8. Índices y vistas

- GIN sobre `products.search_vector` y trigramas (`pg_trgm`) sobre `name` para la búsqueda tolerante.
- Índices por `status`, `category_id`, `team_id`, `season_id`, `brand_id`, `published_at` y `(product_id, size_id)`.
- Vista `product_listing`: producto, precio efectivo, stock total, talles disponibles y portada. Es la base del catálogo.
- Vista `product_sales_90d`: unidades vendidas en los últimos 90 días (orden "más vendidos" y dashboard).
- Las métricas del dashboard se calculan por consulta; con este volumen no hace falta un data warehouse.
