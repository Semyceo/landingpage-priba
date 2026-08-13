import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Seo } from "@/components/seo/Seo";

export function NotFoundPage() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-4 py-24 text-center">
      {/*
        L'hébergement statique renvoie index.html en 200 sur toutes les routes :
        sans `noindex`, Google indexerait ces pages introuvables comme des soft
        404. `follow` reste actif pour que les liens vers l'accueil soient suivis.
      */}
      <Seo
        title="Page introuvable"
        description="La page que vous recherchez n'existe pas ou a été déplacée. Retrouvez toutes les résidences PRIBA depuis l'accueil."
        path="/404"
        noindex
      />
      <p className="font-display text-6xl text-gold-deep">404</p>
      <h1 className="font-display text-2xl text-navy">Page introuvable</h1>
      <p className="max-w-md text-sm text-stone">
        La page que vous recherchez n'existe pas ou a été déplacée.
      </p>
      <Button as="link" to="/" variant="secondary">
        Retour à l'accueil
      </Button>
    </Container>
  );
}
