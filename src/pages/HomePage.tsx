import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Award, HeartHandshake, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/StateViews";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { Parallax } from "@/components/motion/Parallax";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import {
  drawLineVariants,
  editorialTransition,
  fadeUpVariants,
  maskedLineVariants,
} from "@/components/motion/presets";
import { useProjects } from "@/features/catalog/hooks/useProjects";
import { useSiteSettings } from "@/features/catalog/hooks/useSiteSettings";
import {
  getCompanyStorySettings,
  getContactSettings,
  getHeroSettings,
  getStatsSettings,
} from "@/features/catalog/settingsTypes";
import { ProjectCard } from "@/features/catalog/components/ProjectCard";
import { Seo } from "@/components/seo/Seo";
import {
  buildGraph,
  buildOrganization,
  buildProjectListItems,
  buildWebSite,
} from "@/lib/seo/structuredData";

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
  const prefersReducedMotion = useReducedMotion();

  const hero = getHeroSettings(settings);
  const story = getCompanyStorySettings(settings);
  const stats = getStatsSettings(settings);
  const contact = getContactSettings(settings);
  const featuredProjects = projects.slice(0, 3);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const heroContentY = useTransform(scrollYProgress, [0, 0.6], ["0%", "-18%"]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <div>
      <Seo
        title="PRIBA — Promoteur immobilier en Tunisie depuis 1989"
        description="PRIBA conçoit et livre des résidences haut standing en Tunisie depuis 1989 : appartements, places de parking et celliers, du plan à la remise des clés."
        path="/"
        jsonLd={buildGraph([
          buildOrganization(contact),
          buildWebSite(),
          featuredProjects.length > 0
            ? buildProjectListItems(featuredProjects)
            : undefined,
        ])}
      />
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-navy text-ivory"
      >
        <motion.div
          className="absolute inset-0"
          style={prefersReducedMotion ? undefined : { y: heroImageY }}
        >
          <motion.img
            src="/demo-media/hedi-3/facade-hero.jpg"
            alt=""
            aria-hidden="true"
            width={1920}
            height={1434}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full scale-[1.06] object-cover opacity-40"
            initial={{ scale: 1.18 }}
            animate={{ scale: 1.06 }}
            transition={editorialTransition(2)}
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/80 to-navy/40" />
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: heroContentY, opacity: heroContentOpacity }
          }
        >
          <Container className="relative flex min-h-[80vh] flex-col justify-center gap-6 py-24">
            <motion.div
              className="flex flex-col gap-6"
              initial="hidden"
              animate="visible"
              transition={{ staggerChildren: 0.15, delayChildren: 0.2 }}
            >
              <motion.p
                variants={fadeUpVariants}
                className="flex items-center gap-4 text-sm font-semibold uppercase tracking-[0.25em] text-gold-soft"
              >
                <motion.span
                  variants={drawLineVariants}
                  className="h-px w-12 origin-left bg-gold"
                  aria-hidden="true"
                />
                {hero.eyebrow}
              </motion.p>
              <h1 className="max-w-3xl font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
                <span className="block overflow-hidden pb-1">
                  <motion.span variants={maskedLineVariants} className="block">
                    {hero.title_line_1}
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    variants={maskedLineVariants}
                    className="block text-gold"
                  >
                    {hero.title_line_2}
                  </motion.span>
                </span>
              </h1>
              <motion.p
                variants={fadeUpVariants}
                className="max-w-xl text-lg text-ivory/80"
              >
                {hero.subtitle}
              </motion.p>
              <motion.div
                variants={fadeUpVariants}
                className="mt-4 flex flex-wrap gap-4"
              >
                <Button as="link" to="/projets" size="lg" variant="secondary">
                  Découvrir nos projets
                </Button>
                <Button
                  as="link"
                  to="/contact"
                  size="lg"
                  variant="ghost"
                  className="border-ivory/40 text-ivory hover:border-gold hover:text-gold-soft"
                >
                  Nous contacter
                </Button>
              </motion.div>
            </motion.div>
          </Container>
        </motion.div>

        <motion.div
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          aria-hidden="true"
        >
          <span className="text-[0.65rem] uppercase tracking-[0.3em] text-ivory/60">
            Découvrir
          </span>
          <span className="relative h-12 w-px overflow-hidden bg-ivory/20">
            <motion.span
              className="absolute inset-x-0 top-0 h-full bg-gold"
              animate={{ y: ["-100%", "100%"] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
                repeatDelay: 0.4,
              }}
            />
          </span>
        </motion.div>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 md:grid-cols-2 md:items-center">
          <ImageReveal className="aspect-[4/3] rounded-3xl">
            <Parallax amplitude={8} className="h-full w-full">
              <img
                src="/demo-media/hedi-3/lobby.jpg"
                alt="Hall d'entrée d'une résidence PRIBA"
                width={1920}
                height={1434}
                loading="lazy"
                decoding="async"
                className="h-full w-full scale-110 object-cover"
              />
            </Parallax>
          </ImageReveal>
          <div>
            <Reveal>
              <SectionHeading eyebrow="Depuis 1989" title={story.title} />
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-6 text-base leading-relaxed text-stone">
                {story.body}
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      {stats.length > 0 && (
        <section className="bg-navy py-16 text-ivory">
          <Container>
            <StaggerGroup className="grid grid-cols-2 gap-8 sm:grid-cols-4">
              {stats.map((stat) => (
                <StaggerItem key={stat.label} className="text-center">
                  <p className="font-display text-3xl text-gold sm:text-4xl">
                    <AnimatedNumber value={stat.value} />
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-wider text-ivory/70">
                    {stat.label}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </Container>
        </section>
      )}

      <section className="py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="Nos réalisations"
                title="Résidences en cours de commercialisation"
                subtitle="Découvrez nos résidences haut standing, du studio au grand appartement familial."
              />
            </Reveal>
            <Reveal delay={0.2}>
              <Button as="link" to="/projets" variant="ghost">
                Voir tous les projets
              </Button>
            </Reveal>
          </div>

          <div className="mt-12">
            {isLoading && <LoadingState label="Chargement des projets…" />}
            {error && <ErrorState message={error} />}
            {!isLoading && !error && featuredProjects.length === 0 && (
              <EmptyState message="Aucun projet publié pour le moment." />
            )}
            {!isLoading && !error && featuredProjects.length > 0 && (
              <StaggerGroup
                stagger={0.15}
                className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
              >
                {featuredProjects.map((project) => (
                  <StaggerItem key={project.project_id} className="h-full">
                    <ProjectCard project={project} />
                  </StaggerItem>
                ))}
              </StaggerGroup>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-ivory-soft py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Nos engagements"
              title="Un savoir-faire au service de votre projet de vie"
              className="mx-auto"
            />
          </Reveal>
          <StaggerGroup stagger={0.15} className="mt-12 grid gap-8 sm:grid-cols-3">
            {ENGAGEMENTS.map((item) => (
              <StaggerItem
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
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <section className="overflow-hidden bg-navy py-20 text-center text-ivory">
        <Container>
          <Reveal>
            <h2 className="font-display text-3xl sm:text-4xl">
              Prêt à trouver votre résidence d'exception&nbsp;?
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-4 max-w-xl text-ivory/80">
              Nos conseillers vous accompagnent pour choisir l'appartement, la
              place de parking ou le cellier qui correspond à votre projet de
              vie.
            </p>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
