import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  value === "" || value === undefined ? undefined : value;

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url({
    message: "VITE_SUPABASE_URL doit être une URL Supabase valide.",
  }),
  VITE_SUPABASE_ANON_KEY: z.string().min(20, {
    message: "VITE_SUPABASE_ANON_KEY est manquante ou invalide.",
  }),
  VITE_QUOTE_API_URL: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .url({
        message: "VITE_QUOTE_API_URL doit être une URL valide vers l'API de devis.",
      })
      .optional(),
  ),
  VITE_SITE_URL: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .url({
        message:
          "VITE_SITE_URL doit être l'URL absolue du site publié (ex. https://priba.tn).",
      })
      .optional(),
  ),
});

function loadEnv() {
  const parsed = envSchema.safeParse(import.meta.env);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(
      `Configuration invalide des variables d'environnement Vite :\n${details}\n\nVérifiez votre fichier .env.local (voir .env.example).`,
    );
  }

  return parsed.data;
}

export const env = loadEnv();
