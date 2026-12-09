import { LookupForm } from "@/features/order-lookup/components/lookup-form";
import { getPublicEnv } from "@/lib/env/public";

export const metadata = { title: "Seguir mi pedido" };

export default function PedidoLookupPage() {
  return (
    <section className="cascada mx-auto grid max-w-xl gap-6 px-3 pt-8 pb-16">
      <header className="grid gap-2">
        <h1 className="display text-display-lg">Seguir mi pedido</h1>
        <p>
          Te mandamos un link a tu email apenas hiciste la compra: ahí ves el estado de tu pedido.
          Si no lo encontrás, pedí que te lo enviemos de nuevo con tu número de pedido y el email
          que usaste.
        </p>
      </header>
      <LookupForm turnstileSiteKey={getPublicEnv().NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null} />
    </section>
  );
}
