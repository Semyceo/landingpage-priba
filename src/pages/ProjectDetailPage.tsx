import { useParams } from "react-router";
import { CalendarClock, Layers, MapPin, Ruler } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LoadingState, ErrorState } from "@/components/ui/StateViews";
import { useProjectDetail } from "@/features/catalog/hooks/useProjectDetail";
import { Gallery } from "@/features/catalog/components/Gallery";
import { PlansGrid } from "@/features/catalog/components/PlansGrid";
import { UnitsTable } from "@/features/catalog/components/UnitsTable";
import { VirtualTourViewer } from "@/features/catalog/components/VirtualTourViewer";
import { NotFoundPage } from "@/pages/NotFoundPage";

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

  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-ivory">
        {project.cover_image_url && (
          <>
            <img
              src={project.cover_image_url}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/85 to-navy/50" />
          </>
        )}
        <Container className="relative flex min-h-[55vh] flex-col justify-end gap-4 py-20">
          <Badge status={project.statut} className="w-fit" />
          <h1 className="font-display text-4xl sm:text-5xl">{project.nom_projet}</h1>
          {project.adresse && (
            <p className="flex items-center gap-2 text-ivory/80">
              <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
              {project.adresse}
            </p>
          )}
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <SectionHeading title={project.headline || "Présentation du projet"} />
            <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-stone">
              {project.description}
            </p>

            {project.highlights.length > 0 && (
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-2 rounded-xl bg-ivory-soft px-4 py-3 text-sm text-navy"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="space-y-4 rounded-3xl border border-line bg-white p-6">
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
          </aside>
        </Container>
      </section>

      {photos.length > 0 && (
        <section className="border-t border-line py-16">
          <Container>
            <SectionHeading eyebrow="Galerie" title="Photos du projet" />
            <div className="mt-10">
              <Gallery photos={photos} />
            </div>
          </Container>
        </section>
      )}

      {plans.length > 0 && (
        <section className="border-t border-line bg-ivory-soft py-16">
          <Container>
            <SectionHeading eyebrow="Typologies" title="Plans des appartements" />
            <div className="mt-10">
              <PlansGrid plans={plans} />
            </div>
          </Container>
        </section>
      )}

      {tours.length > 0 && (
        <section className="border-t border-line py-16">
          <Container>
            <SectionHeading eyebrow="Immersion" title="Visite virtuelle" />
            <div className="mt-10 space-y-8">
              {tours.map((tour) => (
                <VirtualTourViewer key={tour.id} tour={tour} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="border-t border-line bg-ivory-soft py-16">
        <Container>
          <SectionHeading
            eyebrow="Disponibilités"
            title="Appartements, parkings et celliers"
          />
          <div className="mt-10">
            <UnitsTable units={units} />
          </div>
        </Container>
      </section>

      <section className="bg-navy py-16 text-center text-ivory">
        <Container>
          <h2 className="font-display text-2xl sm:text-3xl">
            Intéressé par {project.nom_projet}&nbsp;?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-ivory/80">
            Contactez notre équipe pour organiser une visite ou réserver votre
            bien dès aujourd'hui.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Button as="link" to="/contact" size="lg" variant="secondary">
              Réserver ce bien
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
