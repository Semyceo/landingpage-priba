import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Lock } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { useAuth } from "@/features/auth/AuthContext";
import { Seo } from "@/components/seo/Seo";

export function LoginPage() {
  const { session, isStaff, isLoading, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && session && isStaff) {
    const redirectTo =
      (location.state as { from?: string } | null)?.from ?? "/admin";
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await signIn(email, password);

    if (result.error) {
      setError("Identifiants incorrects. Veuillez réessayer.");
      setIsSubmitting(false);
      return;
    }

    navigate("/admin", { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-6">
      <Seo
        title="Espace PRIBA"
        description="Accès réservé à l'équipe PRIBA."
        path="/login"
        noindex
      />
      <Container className="flex max-w-md flex-col gap-8 rounded-3xl border border-ivory/10 bg-navy-deep/60 p-10 text-ivory">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/20 text-gold">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl">Espace PRIBA</h1>
          <p className="text-sm text-ivory/60">
            Accès réservé aux équipes PRIBA pour la gestion de la vitrine.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="text-sm text-ivory/80">
              E-mail professionnel
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-ivory/20 bg-ivory/5 px-4 py-3 text-sm text-ivory focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm text-ivory/80">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-ivory/20 bg-ivory/5 px-4 py-3 text-sm text-ivory focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-gold px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </Container>
    </div>
  );
}
