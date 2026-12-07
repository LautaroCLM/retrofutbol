import "server-only";

import { listSizeCharts } from "../size-charts/repository";
import { TAXONOMIES, type TaxonomyDef } from "../taxonomies/config";
import { listItems } from "../taxonomies/repository";

const options = async (def: TaxonomyDef) =>
  (await listItems(def)).map((item) => ({
    value: item.id,
    label: String(item[def.titleField]),
  }));

/** Listas para los selectores del formulario de producto. */
export async function loadFormOptions() {
  const [categories, teams, seasons, brands, sizes, charts] = await Promise.all([
    options(TAXONOMIES.categorias),
    options(TAXONOMIES.equipos),
    options(TAXONOMIES.temporadas),
    options(TAXONOMIES.marcas),
    options(TAXONOMIES.talles),
    listSizeCharts(),
  ]);
  return {
    categories,
    teams,
    seasons,
    brands,
    sizes,
    sizeCharts: charts.map((c) => ({ value: c.id, label: c.name })),
  };
}
