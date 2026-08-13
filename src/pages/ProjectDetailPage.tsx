import { useParams } from "react-router";
import { motion } from "motion/react";
import { CalendarClock, Layers, MapPin, Ruler } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LoadingState, ErrorState } from "@/components/ui/StateViews";
import { Reveal } from "@/components/motion/Reveal";
import {
  editorialTransition,
  fadeUpVariants,
  REVEAL_VIEWPORT_MARGIN,
} from "@/components/motion/presets";
import { useProjectDetail } from "@/features/catalog/hooks/useProjectDetail";
import { Gallery } from "@/features/catalog/components/Gallery";
import { PlansGrid } from "@/features/catalog/components/PlansGrid";
import { UnitsTable } from "@/features/catalog/components/UnitsTable";
import { VirtualTourViewer } from "@/features/catalog/components/VirtualTourViewer";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { DEFAULT_FILTERS_CONFIG } from "@/types/database";
import { Seo } from "@/components/seo/Seo";
import {
  buildBreadcrumbList,
  buildGraph,
  buildResidence,
} from "@/lib/seo/structuredData";

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { detail, isLoading, error, notFound } = useProjectDetail(slug);

  if (isLoading) {
    return <LoadingState label="Chargement du projet…" />;
  }

  if (error) {
    return (
      <Container className="py-24">
        <ErrorState message={error} />
      </Container>
    );
  }

  if (notFound || !detail) {
    return <NotFoundPage />;
  }

  const { project, media, units } = detail;
  const photos = media.filter((item) => item.kind === "photo");
  const plans = media.filter((item) => item.kind === "plan");
  const tours = media.filter((item) => item.kind === "virtual_tour");
  const availableUnits =
    units.appartements.length + units.parkings.length + units.celliers.length;

  const metaDescription = [
    project.headline,
    project.adresse ? `Résidence PRIBA à ${project.adresse}.` : null,
    project.description,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <Seo
        title={`${project.nom_projet} — Résidence PRIBA`}
        description={
          metaDescription ||
          `Découvrez ${project.nom_projet}, une résidence PRIBA en Tunisie : appartements, parkings et celliers disponibles.`
        }
        path={`/projets/${project.slug}`}
        type="article"
        image={project.cover_image_url ?? undefined}
        imageAlt={project.cover_image_alt ?? project.nom_projet}
        jsonLd={buildGraph([
          buildBreadcrumbList([
            { name: "Accueil", path: "/" },
            { name: "Nos projets", path: "/projets" },
            { name: project.nom_projet, path: `/projets/${project.slug}` },
          ]),
          buildResidence(project, { numberOfUnits: availableUnits }),
        ])}
      />
      <section className="relative overflow-hidden bg-navy text-ivory">
        {project.cover_image_url && (
          <>
            <motion.img
              src={project.cover_image_url}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={editorialTransition(1.8)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/85 to-navy/50" />
          </>
        )}
        <Container className="relative flex min-h-[55vh] flex-col justify-end py-20">
          <motion.div
            className="flex flex-col gap-4"
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.12, delayChildren: 0.15 }}
          >
            <motion.div variants={fadeUpVariants}>
              <Badge status={project.statut} className="w-fit" />
            </motion.div>
            <motion.h1
              variants={fadeUpVariants}
              className="font-display text-4xl sm:text-5xl"
            >
              {project.nom_projet}
            </motion.h1>
            {project.adresse && (
              <motion.p
                variants={fadeUpVariants}
                className="flex items-center gap-2 text-ivory/80"
              >
                <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                {project.adresse}
              </motion.p>
            )}
          </motion.div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <Reveal>
              <SectionHeading title={project.headline || "Présentation du projet"} />
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-stone">
                {project.description}
              </p>
            </Reveal>

            {project.highlights.length > 0 && (
              <motion.ul
                className="mt-8 grid gap-3 sm:grid-cols-2"
                initial="hidden"
                whileInView="visible"
                viewport={{
                  once: true,
                  amount: 0.2,
                  margin: REVEAL_VIEWPORT_MARGIN,
                }}
                transition={{ staggerChildren: 0.08 }}
              >
                {project.highlights.map((highlight) => (
                  <motion.li
                    key={highlight}
                    variants={fadeUpVariants}
                    className="flex items-center gap-2 rounded-xl bg-ivory-soft px-4 py-3 text-sm text-navy"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    {highlight}
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </div>

          <Reveal
            direction="left"
            delay={0.2}
            className="h-fit space-y-4 rounded-3xl border border-line bg-white p-6"
          >
            <h2 className="font-display text-lg text-navy">Informations clés</h2>
            <dl className="space-y-3 text-sm text-stone">
              {project.nombre_blocs !== null && (
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-gold" aria-hidden="true" />
                  <dt className="sr-only">Blocs</dt>
                  <dd>{project.nombre_blocs} bloc(s)</dd>
                </div>
              )}
              {project.nombre_etages !== null && (
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-gold" aria-hidden="true" />
                  <dt className="sr-only">Étages</dt>
                  <dd>{project.nombre_etages} étage(s)</dd>
                </div>
              )}
              {project.surface_batis !== null && (
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-gold" aria-hidden="true" />
                  <dt className="sr-only">Surface bâtie</dt>
                  <dd>{project.surface_batis} m² bâtis</dd>
                </div>
              )}
              {project.date_fin_prevue && (
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-gold" aria-hidden="true" />
                  <dt className="sr-only">Livraison prévue</dt>
                  <dd>
                    Livraison prévue :{" "}
                    {new Date(project.date_fin_prevue).toLocaleDateString("fr-FR", {
                      month: "long",
                      year: "numeric",
                    })}
                  </dd>
                </div>
              )}
            </dl>
            <Button as="link" to="/contact" variant="secondary" className="w-full">
              Demander plus d'informations
            </Button>
          </Reveal>
        </Container>
      </section>

      {photos.length > 0 && (
        <section className="border-t border-line py-16">
          <Container>
            <Reveal>
              <SectionHeading eyebrow="Galerie" title="Photos du projet" />
            </Reveal>
            <Reveal delay={0.15} amount={0.1} className="mt-10">
              <Gallery photos={photos} />
            </Reveal>
          </Container>
        </section>
      )}

      {plans.length > 0 && (
        <section className="border-t border-line bg-ivory-soft py-16">
          <Container>
            <Reveal>
              <SectionHeading eyebrow="Typologies" title="Plans des appartements" />
            </Reveal>
            <Reveal delay={0.15} amount={0.1} className="mt-10">
              <PlansGrid plans={plans} />
            </Reveal>
          </Container>
        </section>
      )}

      {tours.length > 0 && (
        <section className="border-t border-line py-16">
          <Container>
            <Reveal>
              <SectionHeading eyebrow="Immersion" title="Visite virtuelle" />
            </Reveal>
            <div className="mt-10 space-y-8">
              {tours.map((tour) => (
                <Reveal key={tour.id} amount={0.1}>
                  <VirtualTourViewer tour={tour} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="border-t border-line bg-ivory-soft py-16">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Disponibilités"
              title="Appartements, parkings et celliers"
            />
          </Reveal>
          <Reveal delay={0.15} amount={0.1} className="mt-10">
            <UnitsTable
              units={units}
              filtersConfig={project.filters_config ?? DEFAULT_FILTERS_CONFIG}
            />
          </Reveal>
        </Container>
      </section>

      <section className="bg-navy py-16 text-center text-ivory">
        <Container>
          <Reveal>
            <h2 className="font-display text-2xl sm:text-3xl">
              Intéressé par {project.nom_projet}&nbsp;?
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-3 max-w-lg text-ivory/80">
              Contactez notre équipe pour organiser une visite ou réserver votre
              bien dès aujourd'hui.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Button as="link" to="/contact" size="lg" variant="secondary">
                Réserver ce bien
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
