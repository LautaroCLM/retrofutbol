type Orderable = { id: string; sortOrder: number };

/** Mueve una foto una posición y renumera: la primera es la portada. */
export function moveImage<T extends Orderable>(images: T[], id: string, direction: -1 | 1): T[] {
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const from = sorted.findIndex((image) => image.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= sorted.length) return renumber(sorted);
  [sorted[from], sorted[to]] = [sorted[to]!, sorted[from]!];
  return renumber(sorted);
}

export function removeImage<T extends Orderable>(images: T[], id: string): T[] {
  return renumber([...images].sort((a, b) => a.sortOrder - b.sortOrder).filter((i) => i.id !== id));
}

function renumber<T extends Orderable>(images: T[]): T[] {
  return images.map((image, index) => ({ ...image, sortOrder: index }));
}
