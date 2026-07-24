import type { PribaSiteCatalogImmeubleRow } from "@/types/database";

export function filterProjectsBySearch(
  projects: PribaSiteCatalogImmeubleRow[],
  query: string,
): PribaSiteCatalogImmeubleRow[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return projects;
  }

  return projects.filter((project) =>
    [project.nom_projet, project.adresse ?? ""].some((field) =>
      field.toLowerCase().includes(normalized),
    ),
  );
}
