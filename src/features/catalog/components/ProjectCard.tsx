import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router";
import type { PribaSiteCatalogImmeubleRow } from "@/types/database";
import { Badge } from "@/components/ui/Badge";

export function ProjectCard({
  project,
}: {
  project: PribaSiteCatalogImmeubleRow;
}) {
  return (
    <Link
      to={`/projets/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition-shadow duration-300 ease-out hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ivory-soft">
        {project.cover_image_url ? (
          <img
            src={project.cover_image_url}
            alt={project.cover_image_alt ?? project.nom_projet}
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center font-display text-4xl text-stone-light/50"
            aria-hidden="true"
          >
            {project.nom_projet.charAt(0)}
          </div>
        )}
        <div className="absolute left-4 top-4">
          <Badge status={project.statut} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-display text-xl text-navy">{project.nom_projet}</h3>
        {project.adresse && (
          <p className="flex items-center gap-2 text-sm text-stone">
            <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
            {project.adresse}
          </p>
        )}
        <p className="line-clamp-3 text-sm leading-relaxed text-stone">
          {project.headline || project.description}
        </p>
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-navy transition-colors group-hover:text-gold">
          Découvrir le projet
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
