import { Award, HeartHandshake, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/StateViews";
import { useProjects } from "@/features/catalog/hooks/useProjects";
import { useSiteSettings } from "@/features/catalog/hooks/useSiteSettings";
import {
  getCompanyStorySettings,
  getHeroSettings,
  getStatsSettings,
} from "@/features/catalog/settingsTypes";
import { ProjectCard } from "@/features/catalog/components/ProjectCard";

const ENGAGEMENTS = [
  {
    icon: Award,
    title: "30 ans d'expérience",
    description:
      "Depuis 1989, PRIBA sélectionne les meilleurs emplacements et les meilleurs matériaux pour chaque résidence.",
  },
  {
    icon: ShieldCheck,
    title: "Qualité maîtrisée",
    description:
      "Suivi rigoureux de chantier, finitions haut de gamme et respect des délais annoncés.",
  },
  {
    icon: HeartHandshake,
    title: "Accompagnement personnalisé",
    description:
      "Un interlocuteur dédié du premier contact à la remise des clés, pour un parcours d'achat serein.",
  },
];

export function HomePage() {
  const { settings } = useSiteSettings();
  const { projects, isLoading, error } = useProjects();

  const hero = getHeroSettings(settings);
  const story = getCompanyStorySettings(settings);
  const stats = getStatsSettings(settings);
  const featuredProjects = projects.slice(0, 3);

  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-ivory">
        <img
          src="/demo-media/hedi-3/facade-hero.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/80 to-navy/40" />
        <Container className="relative flex min-h-[80vh] flex-col justify-center gap-6 py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-gold">
            {hero.eyebrow}
          </p>
          <h1 className="max-w-3xl font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
            {hero.title_line_1}
            <br />
            <span className="text-gold">{hero.title_line_2}</span>
          </h1>
          <p className="max-w-xl text-lg text-ivory/80">{hero.subtitle}</p>
          <div className="mt-4 flex flex-wrap gap-4">
            <Button as="link" to="/projets" size="lg" variant="secondary">
              Découvrir nos projets
            </Button>
            <Button as="link" to="/contact" size="lg" variant="ghost" className="border-ivory/40 text-ivory hover:border-gold hover:text-gold">
              Nous contacter
            </Button>
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 md:grid-cols-2 md:items-center">
          <div className="overflow-hidden rounded-3xl">
            <img
              src="/demo-media/hedi-3/lobby.jpg"
              alt="Hall d'entrée d'une résidence PRIBA"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <SectionHeading eyebrow="Depuis 1989" title={story.title} />
            <p className="mt-6 text-base leading-relaxed text-stone">
              {story.body}
            </p>
          </div>
        </Container>
      </section>

      {stats.length > 0 && (
        <section className="bg-navy py-16 text-ivory">
          <Container className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl text-gold sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs uppercase tracking-wider text-ivory/70">
                  {stat.label}
                </p>
              </div>
            ))}
          </Container>
        </section>
      )}

      <section className="py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Nos réalisations"
              title="Résidences en cours de commercialisation"
              subtitle="Découvrez nos résidences haut standing, du studio au grand appartement familial."
            />
            <Button as="link" to="/projets" variant="ghost">
              Voir tous les projets
            </Button>
          </div>

          <div className="mt-12">
            {isLoading && <LoadingState label="Chargement des projets…" />}
            {error && <ErrorState message={error} />}
            {!isLoading && !error && featuredProjects.length === 0 && (
              <EmptyState message="Aucun projet publié pour le moment." />
            )}
            {!isLoading && !error && featuredProjects.length > 0 && (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {featuredProjects.map((project) => (
                  <ProjectCard key={project.project_id} project={project} />
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-ivory-soft py-20 sm:py-28">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Nos engagements"
            title="Un savoir-faire au service de votre projet de vie"
            className="mx-auto"
          />
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {ENGAGEMENTS.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-line bg-white p-8 text-center"
              >
                <item.icon
                  className="mx-auto h-8 w-8 text-gold"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-display text-lg text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-navy py-20 text-center text-ivory">
        <Container>
          <h2 className="font-display text-3xl sm:text-4xl">
            Prêt à trouver votre résidence d'exception&nbsp;?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/80">
            Nos conseillers vous accompagnent pour choisir l'appartement, la
            place de parking ou le cellier qui correspond à votre projet de
            vie.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button as="link" to="/projets" size="lg" variant="secondary">
              Explorer le catalogue
            </Button>
            <Button
              as="link"
              to="/contact"
              size="lg"
              variant="ghost"
              className="border-ivory/40 text-ivory hover:border-gold hover:text-gold"
            >
              Demander un rendez-vous
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
