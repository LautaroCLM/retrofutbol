// Levanta los emuladores de Firebase (Auth, Firestore y Storage) conservando los datos entre
// reinicios en .firebase-data (ignorado por Git). La primera vez no hay nada que importar.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const DATA_DIR = ".firebase-data";
const args = [
  "emulators:start",
  "--only",
  "auth,firestore,storage",
  `--export-on-exit=${DATA_DIR}`,
];
if (existsSync(`${DATA_DIR}/firebase-export-metadata.json`)) args.push(`--import=${DATA_DIR}`);

const child = spawn("firebase", args, { stdio: "inherit", shell: true });
child.on("exit", (code) => process.exit(code ?? 0));
