// Da de alta (o actualiza) a un integrante del panel: crea la cuenta en Firebase Auth y le fija el
// rol como custom claim. El registro público no existe: así entra el staff.
//
//   npm run staff:create -- --email dueno@ejemplo.com --name "Nombre" --role owner
//
// Con --reset se pide una contraseña nueva para una cuenta que ya existe.
//
// La contraseña se pide por consola (no se pasa como argumento para que no quede en el historial).
// Sin credenciales y con FIREBASE_AUTH_EMULATOR_HOST definida, actúa sobre el emulador local.
import { parseArgs } from "node:util";

import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string", default: "staff" },
    reset: { type: "boolean", default: false },
  },
});

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

if (!values.email || !values.name) fail("Faltan --email y --name.");
if (values.role !== "owner" && values.role !== "staff") fail("--role debe ser owner o staff.");

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) fail("Falta FIREBASE_PROJECT_ID (ver .env.example).");
const emulator = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
if (emulator && process.env.NODE_ENV === "production") fail("No uses emuladores en producción.");
if (!emulator && !process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  fail("Falta FIREBASE_SERVICE_ACCOUNT_JSON o un emulador activo.");
}

function readPassword(prompt) {
  return new Promise((resolve) => {
    process.stdout.write(prompt);
    let typed = "";
    process.stdin.setRawMode?.(true);
    process.stdin.resume();
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", function onData(char) {
      for (const c of char) {
        if (c === "\r" || c === "\n") {
          process.stdin.setRawMode?.(false);
          process.stdin.pause();
          process.stdin.off("data", onData);
          process.stdout.write("\n");
          resolve(typed);
          return;
        }
        if (c === "\u0003") process.exit(130);
        // Borrar llega como DEL (\u007f) o, en la consola de Windows, como \b.
        typed = c === "\u007f" || c === "\b" ? typed.slice(0, -1) : typed + c;
      }
    });
  });
}

initializeApp({
  projectId,
  ...(emulator ? {} : { credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)) }),
});
const auth = getAuth();
const email = values.email.trim().toLowerCase();

async function askPassword() {
  const password = await readPassword("Contraseña (10 o más, con letras y números): ");
  if (password.length < 10 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
    fail("La contraseña no cumple los requisitos.");
  }
  return password;
}

let user = await auth.getUserByEmail(email).catch(() => null);
if (!user) {
  const password = await askPassword();
  user = await auth.createUser({ email, password, displayName: values.name, emailVerified: true });
  console.log(`Cuenta creada: ${email}`);
} else {
  const password = values.reset ? await askPassword() : undefined;
  await auth.updateUser(user.uid, { displayName: values.name, ...(password ? { password } : {}) });
  console.log(
    `La cuenta ya existía: se actualizan nombre${password ? ", contraseña" : ""} y rol (${email}).`,
  );
}

await auth.setCustomUserClaims(user.uid, { role: values.role });
await auth.revokeRefreshTokens(user.uid); // las sesiones abiertas toman el rol nuevo al volver a ingresar
console.log(`Rol asignado: ${values.role}`);
