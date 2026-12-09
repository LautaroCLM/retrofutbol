import { WithdrawalForm } from "@/features/withdrawal/components/withdrawal-form";
import { getPublicEnv } from "@/lib/env/public";

export const metadata = { title: "Botón de arrepentimiento" };

export default function ArrepentimientoPage() {
  return (
    <section className="cascada mx-auto grid max-w-xl gap-6 px-3 pt-8 pb-16">
      <header className="grid gap-2">
        <h1 className="display text-display-lg">Botón de arrepentimiento</h1>
        <p>
          Si compraste online y querés arrepentirte de la compra, completá este formulario. Te damos
          un código de trámite y nos comunicamos con vos.
        </p>
      </header>
      <WithdrawalForm turnstileSiteKey={getPublicEnv().NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null} />
    </section>
  );
}
