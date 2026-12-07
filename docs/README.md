# Todo Retro Fútbol — Documentación del proyecto

Etapa actual: **3 — Implementación** (3.0 Fundaciones ✅ · 3.1 Design system en revisión · 3.2 Datos y acceso en curso, ahora sobre Firebase). Las Etapas 1 y 2 están aprobadas; el sistema de diseño vive en [`../DESIGN.md`](../DESIGN.md).

| Documento | Contenido |
|---|---|
| [01-requerimientos.md](01-requerimientos.md) | Visión, usuarios, requerimientos funcionales de tienda y panel, requerimientos no funcionales, reglas de negocio |
| [02-arquitectura.md](02-arquitectura.md) | Stack recomendado y alternativas evaluadas, arquitectura, autenticación y permisos, imágenes, estructura de carpetas, integraciones futuras, entornos y costos |
| [03-modelo-de-datos.md](03-modelo-de-datos.md) | Modelo de datos en Firestore, operaciones transaccionales y permisos |
| [04-direccion-de-diseno.md](04-direccion-de-diseno.md) | Identidad, paleta, tipografía, principios, tienda, dashboard, responsive y fotografía |
| [05-mvp-y-etapas.md](05-mvp-y-etapas.md) | Alcance del MVP, lo que queda afuera y plan de desarrollo por etapas |
| [06-decisiones.md](06-decisiones.md) | Decisiones pendientes y registro de decisiones tomadas |
| [diseno/](diseno/) | Etapa 2: muestrario tipográfico, tokens (`tokens.css`) y su página de referencia |
| [diseno/prototipo/](diseno/prototipo/) | Etapa 2.5: prototipos navegables de la tienda (inicio, catálogo, ficha, checkout, confirmación) y del panel (inicio, editor de producto, detalle de pedido). Datos e ilustraciones provisorios. Se abren servidos por http (ver `.claude/launch.json`) |

Registro del producto para las skills de diseño: [`../PRODUCT.md`](../PRODUCT.md). Sistema de diseño (tokens, reglas y componentes): [`../DESIGN.md`](../DESIGN.md).

## Cómo se trabaja

1. Ninguna etapa empieza sin validar la anterior.
2. Las decisiones importantes se registran en `06-decisiones.md` antes de implementarse.
3. No se cargan datos inventados en producción: los datos de prueba viven solo en el entorno de desarrollo y están marcados como tales.
