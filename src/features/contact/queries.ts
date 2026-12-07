import "server-only";

import { adminDb } from "@/lib/firebase/admin";

export type ContactInfo = {
  email: string | null;
  whatsapp: string | null;
  pickupNote: string | null;
};

export async function getContactInfo(): Promise<ContactInfo> {
  const doc = await adminDb().collection("settings").doc("store").get();
  return {
    email: (doc.get("contactEmail") as string | null) || null,
    whatsapp: (doc.get("whatsapp") as string | null) || null,
    pickupNote: (doc.get("pickupNote") as string | null) || null,
  };
}
