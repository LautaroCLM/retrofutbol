import { SocialButton } from "@/components/store/social-button";
import { INSTAGRAM, WHATSAPP } from "@/lib/social";

/** Invitación a seguir la cuenta y a escribir: novedades en Instagram, consultas y catálogo en WhatsApp. */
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
            Seguinos y escribinos
          </h2>
          <p className="max-w-md text-ink-200">
            En Instagram mostramos las camisetas que van llegando. Por WhatsApp respondemos tus
            consultas y podés ver nuestro catálogo.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <SocialButton red="instagram" variant="etiqueta" label="Seguinos" />
          <SocialButton
            red="whatsapp"
            variant="etiqueta"
            label="Ver el catálogo"
            href={WHATSAPP.catalogUrl}
          />
        </div>
      </div>
    </section>
  );
}
