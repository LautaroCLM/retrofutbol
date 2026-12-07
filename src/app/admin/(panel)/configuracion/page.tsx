import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { requireOwner } from "@/features/auth/staff";
import { SETTINGS, type SettingsDef } from "@/features/settings/config";
import { SettingsForm } from "@/features/settings/components/settings-form";
import { getSettingsDoc } from "@/features/settings/repository";

export const instant = false;

export const metadata = { title: "Configuración" };

async function initialFor(def: SettingsDef) {
  const saved = await getSettingsDoc(def.id);
  const values = { ...def.defaults };
  for (const [key, value] of Object.entries(saved ?? {})) {
    if (value !== null && value !== undefined) values[key] = String(value);
  }
  return values;
}

export default async function ConfiguracionPage() {
  await requireOwner();
  const [store, bank] = await Promise.all([
    initialFor(SETTINGS.store),
    initialFor(SETTINGS.bankTransfer),
  ]);
  return (
    <>
      <h1 className="text-admin-h1 font-bold">Configuración</h1>
      <p className="mt-2 text-muted">Solo el dueño puede cambiar estos datos.</p>

      <section className="mt-8 grid gap-4 border-t border-border pt-6">
        <h2 className="text-admin-h2 font-bold">Entrega</h2>
        <Link
          href="/admin/catalogo/envios"
          className="flex min-h-14 max-w-md items-center justify-between gap-3 border-y border-border py-3 text-admin-body font-semibold no-underline"
        >
          Métodos de entrega y costos
          <Icon name="chevron-der" size="sm" />
        </Link>
      </section>

      {[SETTINGS.store, SETTINGS.bankTransfer].map((def, i) => (
        <section key={def.id} className="mt-8 grid gap-4 border-t border-border pt-6">
          <h2 className="text-admin-h2 font-bold">{def.title}</h2>
          <p className="text-muted">{def.intro}</p>
          <SettingsForm id={def.id} fields={def.fields} initial={i === 0 ? store : bank} />
        </section>
      ))}
    </>
  );
}
