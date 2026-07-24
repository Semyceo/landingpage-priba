import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

const PRIBA_ENTREPRISE = "priba";

export interface SignInResult {
  error: string | null;
}

export function createAuthService(client: SupabaseClient) {
  async function signInWithPassword(
    email: string,
    password: string,
  ): Promise<SignInResult> {
    const { error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  }

  async function signOut(): Promise<void> {
    await client.auth.signOut();
  }

  async function getSession(): Promise<Session | null> {
    const { data } = await client.auth.getSession();
    return data.session ?? null;
  }

  async function checkIsPribaStaff(): Promise<boolean> {
    const { data, error } = await client.rpc("user_can_access_entreprise", {
      p_entreprise: PRIBA_ENTREPRISE,
    });

    if (error) {
      return false;
    }

    return Boolean(data);
  }

  function onAuthStateChange(
    callback: (session: Session | null) => void,
  ): () => void {
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });

    return () => data.subscription.unsubscribe();
  }

  return {
    signInWithPassword,
    signOut,
    getSession,
    checkIsPribaStaff,
    onAuthStateChange,
  };
}

export const authService = createAuthService(supabase);
