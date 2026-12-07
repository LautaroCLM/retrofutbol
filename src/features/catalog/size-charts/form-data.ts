const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
};

/** «54», «54,5» o «54.5» centímetros. NaN si no es un número. */
const cm = (value: string) =>
  /^\d{1,3}([.,]\d)?$/.test(value) ? Number(value.replace(",", ".")) : NaN;

/**
 * Lee las medidas del formulario. Un talle sin ninguna medida se omite; con una sola, queda como
 * NaN para que la validación pida completar las dos.
 */
export function readSizeChartForm(form: FormData, sizeIds: string[]) {
  const rows = sizeIds.flatMap((sizeId) => {
    const chest = text(form, `chest-${sizeId}`);
    const length = text(form, `length-${sizeId}`);
    return chest || length ? [{ sizeId, chestCm: cm(chest), lengthCm: cm(length) }] : [];
  });
  return { name: text(form, "name"), rows, notes: text(form, "notes") };
}
