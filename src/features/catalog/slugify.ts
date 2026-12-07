/** "Camiseta Titular 1986" → "camiseta-titular-1986". Sin tildes, ñ → n, solo [a-z0-9-]. */
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
