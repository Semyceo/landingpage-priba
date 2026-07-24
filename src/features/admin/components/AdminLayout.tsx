import { Link, Outlet, useNavigate } from "react-router";
import { LogOut } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { useAuth } from "@/features/auth/AuthContext";

export function AdminLayout() {
  const { signOut, session } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-ivory-soft">
      <header className="border-b border-line bg-navy text-ivory">
        <Container className="flex h-16 items-center justify-between">
          <Link to="/admin" className="font-display text-lg tracking-wide">
            Espace PRIBA — Vitrine
          </Link>
          <div className="flex items-center gap-4 text-sm text-ivory/70">
            <span className="hidden sm:inline">{session?.user.email}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-ivory/30 px-4 py-2 text-xs font-medium uppercase tracking-wider text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        </Container>
      </header>
      <main>
        <Container className="py-10">
          <Outlet />
        </Container>
      </main>
    </div>
  );
}
