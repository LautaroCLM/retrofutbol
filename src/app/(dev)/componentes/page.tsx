import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { controlClasses, Field } from "@/components/ui/field";
import { Icon, type IconName } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { LockerDoor } from "@/components/ui/locker-door";
import { Mark } from "@/components/ui/mark";
import { Plate } from "@/components/ui/plate";
import { Price } from "@/components/ui/price";
import { StatusBadge, type OrderStatus } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import { discountPercent } from "@/lib/format";

import { Colors } from "./colors";
import { Section } from "./section";
import { SizeDemo } from "./size-demo";

export const metadata: Metadata = { title: "Referencia de componentes", robots: { index: false } };

const ICONS: IconName[] = [
  "bolsa",
  "buscar",
  "menu",
  "cerrar",
  "filtro",
  "whatsapp",
  "camion",
  "local",
  "tarjeta",
  "banco",
  "alerta",
  "check",
];
const STATUSES: OrderStatus[] = [
  "pendiente_pago",
  "pagado",
  "en_preparacion",
  "despachado",
  "entregado",
  "cancelado",
];

/** Página de referencia del sistema de diseño (Etapa 3.1). Solo existe en desarrollo. */
export default function ComponentsReference() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto max-w-[1080px] px-4 pb-20 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-8">
        <h1 className="display text-display-lg">Referencia de componentes</h1>
        <p className="text-sm text-muted">
          Valores de ejemplo, solo para revisar el sistema. Fuente: DESIGN.md.
        </p>
      </header>

      <Section
        title="Colores"
        note="Valores provisorios hasta tener el logo original en vector (D4)."
      >
        <Colors />
      </Section>

      <Section title="Tipografía">
        <p className="stencil text-num-hook">07</p>
        <p className="display mt-4 text-display-md">Boca Juniors</p>
        <p className="mt-2 max-w-[60ch]">
          Hanken Grotesk para el texto y toda la interfaz del panel. El esténcil queda para números
          de gancho, décadas y años; Big Shoulders Display para nombres, precios y talles.
        </p>
      </Section>

      <Section title="Placa e íconos">
        <div className="sobre-tinta flex flex-wrap items-center gap-4 rounded-chapa bg-band p-4 text-on-band">
          <Plate />
          <IconButton icon="bolsa" label="Bolsa" badge={2} />
          <IconButton icon="menu" label="Menú" />
        </div>
        <ul className="mt-4 flex flex-wrap gap-4">
          {ICONS.map((name) => (
            <li key={name} className="grid justify-items-center gap-1 text-[13px] text-muted">
              <Icon name={name} className="text-ink" />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Botones"
        note="Tienda 52 px, panel 40 px. El azul profundo se reserva para la acción."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button>Agregar a la bolsa</Button>
          <Button variant="secundario">Ver el catálogo</Button>
          <Button variant="texto">Limpiar todo</Button>
          <Button disabled>Deshabilitado</Button>
          <Button size="panel">Guardar</Button>
          <Button size="panel" variant="secundario">
            Descartar
          </Button>
        </div>
      </Section>

      <Section
        title="Etiqueta del utilero y talles"
        note="Probá el botón sin elegir talle: avisa y no agrega."
      >
        <div className="grid gap-8 md:grid-cols-2">
          <Tag className="max-w-[420px]">
            <div className="grid grid-cols-[1fr_auto] items-end gap-2">
              <div>
                <h3 className="display text-display-md">Boca Juniors</h3>
                <dl className="mt-1 flex gap-4 text-sm font-semibold">
                  <div>
                    <dt className="text-[13px] font-normal text-muted">Temporada</dt>
                    <dd className="stencil text-xl">1981</dd>
                  </div>
                  <div>
                    <dt className="text-[13px] font-normal text-muted">Tipo</dt>
                    <dd>Titular</dd>
                  </div>
                </dl>
              </div>
              <Price price={85000} compareAt={95000} />
            </div>
            <div className="mt-4">
              <SizeDemo />
            </div>
          </Tag>
          <div className="grid content-start gap-4">
            <SizeDemo compact />
            <div className="flex flex-wrap items-center gap-3">
              <Mark kind="oferta" percent={discountPercent(85000, 95000) ?? 0} />
              <Mark kind="nuevo" />
              <Mark kind="ultimo" />
              <Mark kind="agotado" />
            </div>
            <Price price={92000} size="estante" />
          </div>
        </div>
      </Section>

      <Section title="Campos">
        <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">
          <Field label="Nombre y apellido">
            {(p) => <input {...p} className={controlClasses()} autoComplete="name" />}
          </Field>
          <Field label="Email" error="Revisá el email: le falta el dominio (por ejemplo, .com).">
            {(p) => (
              <input {...p} type="email" defaultValue="juan@correo" className={controlClasses()} />
            )}
          </Field>
          <Field label="Provincia">
            {(p) => (
              <select {...p} className={controlClasses()}>
                <option>Buenos Aires</option>
                <option>Córdoba</option>
              </select>
            )}
          </Field>
          <Field label="Piso y depto." optional hint="Solo si corresponde.">
            {(p) => <input {...p} className={controlClasses()} />}
          </Field>
        </div>
      </Section>

      <Section title="Armarios por época">
        <div className="sobre-tinta bg-band px-4 pt-3">
          <div className="grid grid-cols-4 gap-1.5 lg:gap-3">
            <LockerDoor href="/catalogo" decade="70s" count={14} />
            <LockerDoor href="/catalogo" decade="80s" count={52} />
            <LockerDoor href="/catalogo" decade="90s" count={61} />
            <LockerDoor href="/catalogo" decade="00s" count={23} />
          </div>
        </div>
        <div className="mt-4 flex gap-1.5">
          <LockerDoor href="/catalogo" decade="70s" size="casillero" />
          <LockerDoor href="/catalogo" decade="80s" size="casillero" current />
          <LockerDoor href="/catalogo" decade="90s" size="casillero" />
        </div>
      </Section>

      <Section title="Estados de pedido (panel)">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </Section>
    </main>
  );
}
