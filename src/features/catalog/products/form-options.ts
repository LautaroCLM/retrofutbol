import "server-only";

import { TAXONOMIES, type TaxonomyDef } from "../taxonomies/config";
import { listItems } from "../taxonomies/repository";

const options = async (def: TaxonomyDef) =>
  (await listItems(def)).map((item) => ({
    value: item.id,
    label: String(item[def.titleField]),
  }));

/** Listas para los selectores del formulario de producto. */
export async function loadFormOptions() {
  const [categories, teams, seasons, brands, sizes] = await Promise.all([
    options(TAXONOMIES.categorias),
    options(TAXONOMIES.equipos),
    options(TAXONOMIES.temporadas),
    options(TAXONOMIES.marcas),
    options(TAXONOMIES.talles),
  ]);
  return { categories, teams, seasons, brands, sizes };
}
