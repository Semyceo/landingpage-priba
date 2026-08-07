import { describe, expect, it } from "vitest";
import { filterProjectsBySearch } from "./filterProjects";
import type { PribaSiteCatalogImmeubleRow } from "@/types/database";
import { DEFAULT_FILTERS_CONFIG } from "@/types/database";

function makeProject(
  overrides: Partial<PribaSiteCatalogImmeubleRow>,
): PribaSiteCatalogImmeubleRow {
  return {
    immeuble_id: "im-1",
    project_id: "pj-1",
    slug: "residence-hedi-3",
    nom_projet: "Résidence HEDI 3",
    adresse: "Boumhel El Bassatine, Ben Arous",
    statut: "en_cours",
    nombre_blocs: null,
    nombre_etages: null,
    nombre_sous_sol: null,
    surface_batis: null,
    date_debut: null,
    date_fin_prevue: null,
    headline: "",
    description: "",
    highlights: [],
    display_order: 1,
    filters_config: DEFAULT_FILTERS_CONFIG,
    cover_image_url: null,
    cover_image_alt: null,
    ...overrides,
  };
}

describe("filterProjectsBySearch", () => {
  const projects = [
    makeProject({ nom_projet: "Résidence HEDI 3", adresse: "Ben Arous" }),
    makeProject({
      project_id: "pj-2",
      slug: "residence-hedi-2",
      nom_projet: "Résidence HEDI 2",
      adresse: "Boumhel, Tunis",
    }),
  ];

  it("returns every project when the query is empty", () => {
    expect(filterProjectsBySearch(projects, "")).toEqual(projects);
    expect(filterProjectsBySearch(projects, "   ")).toEqual(projects);
  });

  it("filters case-insensitively by project name", () => {
    const result = filterProjectsBySearch(projects, "hedi 2");
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("residence-hedi-2");
  });

  it("filters by address as well", () => {
    const result = filterProjectsBySearch(projects, "tunis");
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("residence-hedi-2");
  });

  it("returns an empty array when nothing matches", () => {
    expect(filterProjectsBySearch(projects, "sousse")).toEqual([]);
  });
});
