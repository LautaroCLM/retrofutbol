# Todo Retro Fútbol

Tienda online y panel de administración. Next.js (App Router) + TypeScript + Supabase.

- Documentación del proyecto, decisiones y etapas: [`docs/`](docs/README.md)
- Sistema de diseño: [`DESIGN.md`](DESIGN.md) · Registro del producto: [`PRODUCT.md`](PRODUCT.md)

## Requisitos

- Node.js 22.12 o superior (el CI usa Node 24)
- Docker Desktop en ejecución, para la base de datos local de Supabase

## Puesta en marcha

```bash
npm install
npm run db:start        # levanta Supabase local (Postgres, Auth, Storage)
npm run db:status       # muestra la URL y las claves locales
cp .env.example .env.local   # y completar con los valores de db:status
npm run dev             # http://localhost:3000
```

## Scripts

| Script                                    | Qué hace                                       |
| ----------------------------------------- | ---------------------------------------------- |
| `npm run dev`                             | Servidor de desarrollo                         |
| `npm run build`                           | Build de producción                            |
| `npm run check`                           | Lint, tipos, formato y tests (lo mismo que CI) |
| `npm run lint` / `typecheck` / `test`     | Cada verificación por separado                 |
| `npm run format`                          | Formatea el código con Prettier                |
| `npm run db:start` / `db:stop` / `db:reset` | Supabase local; `db:reset` reaplica las migraciones |

## Reglas del código

- Archivos chicos y separados por responsabilidad: componentes, hooks, servicios y lógica de negocio (`src/features/*`).
- Toda validación se repite en el servidor; el cliente nunca es la única barrera.
- Las variables de entorno se validan con Zod (`src/lib/env`). Los secretos solo se leen desde código `server-only`.
- Ninguna tabla queda expuesta por defecto en la API de Supabase: cada permiso se declara en su migración.
