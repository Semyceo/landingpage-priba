import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { LogOut } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { useAuth } from "@/features/auth/AuthContext";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-xs font-medium uppercase tracking-wider transition-colors ${
    isActive ? "text-gold" : "text-ivory/70 hover:text-ivory"
  }`;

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
        <Container className="flex h-16 items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <Link to="/admin" className="font-display text-lg tracking-wide">
              Espace PRIBA — Vitrine
            </Link>
            <nav className="flex items-center gap-4" aria-label="Administration">
              <NavLink to="/admin" end className={navLinkClass}>
                Projets
              </NavLink>
              <NavLink to="/admin/accueil" className={navLinkClass}>
                Page d'accueil
              </NavLink>
            </nav>
          </div>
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
