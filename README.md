# Todo Retro Fútbol

Tienda online y panel de administración. Next.js (App Router) + TypeScript + Firebase.

- Documentación del proyecto, decisiones y etapas: [`docs/`](docs/README.md)
- Sistema de diseño: [`DESIGN.md`](DESIGN.md) · Registro del producto: [`PRODUCT.md`](PRODUCT.md)

## Requisitos

- Node.js 22.12 o superior (el CI usa Node 24)
- Java 21 o superior, para los emuladores de Firebase (no hace falta Docker)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # ya trae los valores para los emuladores
npm run emulators            # Auth, Firestore y Storage locales (UI en http://127.0.0.1:56333)
npm run dev                  # http://localhost:3000 (en otra terminal)
```

La primera vez, los emuladores descargan sus componentes. Los datos se guardan en `.firebase-data/` al cerrarlos.

## Datos de ejemplo

Con los emuladores corriendo, cargá camisetas ficticias (con imágenes, talles, stock, formas de entrega y datos bancarios inventados):

```bash
npm run seed:demo              # carga lo que falte, sin pisar lo tuyo
npm run seed:demo -- --borrar  # borra los datos de ejemplo
```

Solo funciona contra los emuladores locales.

## Scripts

| Script                                | Qué hace                                                         |
| ------------------------------------- | ---------------------------------------------------------------- |
| `npm run dev`                         | Servidor de desarrollo                                           |
| `npm run build`                       | Build de producción                                              |
| `npm run check`                       | Lint, tipos, formato y tests (lo mismo que CI)                   |
| `npm run lint` / `typecheck` / `test` | Cada verificación por separado                                   |
| `npm run format`                      | Formatea el código con Prettier                                  |
| `npm run emulators`                   | Emuladores de Firebase con datos persistentes                    |
| `npm run test:rules`                  | Tests de seguridad de Firestore y Storage (levanta sus propios emuladores) |
| `npm run staff:create`                | Da de alta a un integrante del panel con su rol                  |

## Primer usuario del panel

No hay pantalla de registro. Con los emuladores corriendo, creá al propietario:

```bash
npm run staff:create -- --email tu@email.com --name "Tu nombre" --role owner
```

Pide la contraseña por consola (10 o más caracteres, con letras y números). Después ingresá en `http://localhost:3000/admin/ingresar`. Para un proyecto real de Firebase, ver `.env.example`.

## Reglas del código

- Archivos chicos y separados por responsabilidad: componentes, hooks, servicios y lógica de negocio (`src/features/*`).
- Toda validación se repite en el servidor (Zod); el cliente nunca es la única barrera.
- Las variables de entorno se validan con Zod (`src/lib/env`). Los secretos solo se leen desde código `server-only`.
- Cada página del panel empieza con `await requireStaff()` y exporta `instant = false`; cada Server Action del panel también verifica la sesión. El layout no alcanza como barrera.
- Toda escritura en la base pasa por el servidor (Admin SDK). Las reglas de Firebase bloquean cualquier escritura desde el navegador y limitan la lectura pública al catálogo visible.
