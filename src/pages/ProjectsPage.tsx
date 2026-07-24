import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/StateViews";
import { useProjects } from "@/features/catalog/hooks/useProjects";
import { ProjectCard } from "@/features/catalog/components/ProjectCard";
import { filterProjectsBySearch } from "@/features/catalog/filterProjects";

export function ProjectsPage() {
  const { projects, isLoading, error } = useProjects();
  const [search, setSearch] = useState("");

  const filteredProjects = useMemo(
    () => filterProjectsBySearch(projects, search),
    [projects, search],
  );

  return (
    <div className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          titleAs="h1"
          eyebrow="Catalogue"
          title="Nos projets immobiliers"
          subtitle="Toutes nos résidences en cours de commercialisation en Tunisie : appartements, places de parking et celliers."
        />

        <div className="mt-10 flex items-center gap-3 rounded-full border border-line bg-white px-5 py-3 sm:max-w-md">
          <Search className="h-4 w-4 text-stone" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une résidence ou une ville…"
            className="w-full bg-transparent text-sm text-navy placeholder:text-stone-light focus:outline-none"
            aria-label="Rechercher un projet"
          />
        </div>

        <div className="mt-12">
          {isLoading && <LoadingState label="Chargement du catalogue…" />}
          {error && <ErrorState message={error} />}
          {!isLoading && !error && filteredProjects.length === 0 && (
            <EmptyState message="Aucun projet ne correspond à votre recherche." />
          )}
          {!isLoading && !error && filteredProjects.length > 0 && (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.project_id} project={project} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
