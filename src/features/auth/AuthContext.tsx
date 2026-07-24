import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { authService } from "@/features/auth/authService";

interface AuthContextValue {
  session: Session | null;
  isStaff: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isStaff, setIsStaff] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function applySession(nextSession: Session | null) {
      if (!isMounted) return;
      setSession(nextSession);

      if (!nextSession) {
        setIsStaff(false);
        return;
      }

      const staff = await authService.checkIsPribaStaff();
      if (isMounted) {
        setIsStaff(staff);
      }
    }

    authService.getSession().then((initialSession) => {
      applySession(initialSession).finally(() => {
        if (isMounted) setIsLoading(false);
      });
    });

    const unsubscribe = authService.onAuthStateChange((nextSession) => {
      applySession(nextSession);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isStaff,
      isLoading,
      signIn: (email, password) => authService.signInWithPassword(email, password),
      signOut: () => authService.signOut(),
    }),
    [session, isStaff, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider.");
  }

  return context;
}
