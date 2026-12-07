import { z } from "zod";

z.config(z.locales.es());

export const pageSchema = z.object({
  title: z.string().trim().min(2, { error: "Poné un título." }).max(120),
  body: z.string().trim().max(20_000, { error: "Máximo 20.000 caracteres." }),
  isPublished: z.boolean(),
});
export type PageInput = z.infer<typeof pageSchema>;
