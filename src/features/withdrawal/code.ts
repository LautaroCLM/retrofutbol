import { randomBytes } from "node:crypto";

/** Sin 0/O ni 1/I/L: el cliente lo copia o lo dicta por teléfono. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Código de trámite del botón de arrepentimiento, ej. «ARR-7K2M9QXA». */
export function generateWithdrawalCode(bytes: Uint8Array = randomBytes(8)): string {
  let code = "";
  for (const b of bytes) code += ALPHABET[b % ALPHABET.length];
  return `ARR-${code}`;
}
