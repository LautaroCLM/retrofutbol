/**
 * Formato mínimo de los textos, sin dependencias y sin HTML (no hay nada que inyectar):
 * `## Título`, listas con `- `, **negrita** y [texto](https://enlace). Una línea en blanco separa bloques.
 */
export type Block =
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

export type Inline = { kind: "text" | "bold" | "link"; text: string; href?: string };

export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of body.replace(/\r\n?/g, "\n").split(/\n{2,}/)) {
    const lines = chunk.split("\n").filter((l) => l.trim() !== "");
    if (lines.length === 0) continue;
    if (lines.every((l) => /^\s*-\s+/.test(l))) {
      blocks.push({ type: "list", items: lines.map((l) => l.replace(/^\s*-\s+/, "")) });
    } else if (lines[0]!.startsWith("## ")) {
      blocks.push({ type: "heading", text: lines[0]!.slice(3).trim() });
      const rest = lines.slice(1).join(" ").trim();
      if (rest) blocks.push({ type: "paragraph", text: rest });
    } else {
      blocks.push({ type: "paragraph", text: lines.join(" ").trim() });
    }
  }
  return blocks;
}

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push({ kind: "text", text: text.slice(last, m.index) });
    out.push(m[1] ? { kind: "bold", text: m[1] } : { kind: "link", text: m[2]!, href: m[3] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}
