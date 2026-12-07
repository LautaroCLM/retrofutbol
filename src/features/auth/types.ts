export type StaffRole = "owner" | "staff";

/** Lo mínimo que el panel necesita saber del usuario: nunca el token ni la sesión completa. */
export type StaffMember = {
  userId: string;
  role: StaffRole;
  displayName: string;
};

export type SignInState = { error: string | null; email: string };
