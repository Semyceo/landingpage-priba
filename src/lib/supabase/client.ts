import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Client Supabase non typé génériquement : le schéma exposé à ce projet est
 * volontairement minimal (voir src/types/database.ts) et chaque service
 * caste explicitement les colonnes qu'il sélectionne plutôt que de dépendre
 * de l'inférence générique stricte de Supabase sur un schéma complet.
 */
export const supabase = createClient(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
);
