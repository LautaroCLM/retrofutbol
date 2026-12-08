import { InstagramButton } from "@/components/store/instagram-button";
import { INSTAGRAM } from "@/lib/social";

/** Invitación a seguir la cuenta: novedades, ingresos y reposiciones se anuncian ahí. */
export function InstagramSection() {
  return (
    <section
      aria-labelledby="redes-t"
      className="mx-auto max-w-[var(--container-max)] px-3 pb-16 lg:px-8"
    >
      <div className="sobre-tinta aparecer flex flex-col items-start gap-5 rounded-panel bg-band p-6 py-10 text-on-band sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
        <div className="grid gap-2">
          <p className="stencil text-[13px] text-signature">{INSTAGRAM.handle}</p>
          <h2 id="redes-t" className="display text-display-sm">
            Seguinos en Instagram
          </h2>
          <p className="max-w-md text-ink-200">
            Ahí mostramos las camisetas que van llegando y respondemos tus consultas.
          </p>
        </div>
        <InstagramButton variant="etiqueta" label="Seguinos" className="shrink-0" />
      </div>
    </section>
  );
}
