import type { Metadata } from "next";

import { Plate } from "@/components/ui/plate";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export const metadata: Metadata = {
  title: "Ingresar al panel",
  robots: { index: false, follow: false },
};

/** Ingreso del staff. No hay registro: las cuentas se crean por invitación del propietario. */
export default function SignInPage() {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-admin-bg text-admin-body">
      <header className="sobre-tinta flex h-14 items-center bg-band px-4 text-on-band lg:px-10">
        <Plate href="/" label="Todo Retro Fútbol" />
      </header>
      <main className="flex items-start justify-center px-4 pt-[12vh] pb-16">
        <div className="w-full max-w-[360px]">
          <h1 className="text-admin-h1 font-bold">Ingresar al panel</h1>
          <p className="mt-1 mb-6 text-muted">Solo para el equipo de Todo Retro Fútbol.</p>
          <SignInForm />
        </div>
      </main>
    </div>
  );
}
