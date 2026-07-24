import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import type {
  PribaSiteCatalogAppartementRow,
  PribaSiteCatalogCellierRow,
  PribaSiteCatalogImmeubleRow,
  PribaSiteCatalogParkingRow,
  PribaSiteMediaRow,
} from "@/types/database";

export interface ProjectUnits {
  appartements: PribaSiteCatalogAppartementRow[];
  parkings: PribaSiteCatalogParkingRow[];
  celliers: PribaSiteCatalogCellierRow[];
}

export interface ProjectDetail {
  project: PribaSiteCatalogImmeubleRow;
  media: PribaSiteMediaRow[];
  units: ProjectUnits;
}

export function createCatalogService(client: SupabaseClient) {
  async function listPublishedProjects(): Promise<
    PribaSiteCatalogImmeubleRow[]
  > {
    const { data, error } = await client
      .from("priba_site_catalog_immeubles")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      throw new Error(
        `Impossible de charger le catalogue de projets : ${error.message}`,
      );
    }

    return (data ?? []) as PribaSiteCatalogImmeubleRow[];
  }

  async function getProjectDetailBySlug(
    slug: string,
  ): Promise<ProjectDetail | null> {
    const { data: project, error: projectError } = await client
      .from("priba_site_catalog_immeubles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (projectError) {
      throw new Error(
        `Impossible de charger le projet « ${slug} » : ${projectError.message}`,
      );
    }

    if (!project) {
      return null;
    }

    const typedProject = project as PribaSiteCatalogImmeubleRow;

    const [mediaResult, appartementsResult, parkingsResult, celliersResult] =
      await Promise.all([
        client
          .from("priba_site_media")
          .select("*")
          .eq("project_id", typedProject.project_id)
          .order("display_order", { ascending: true }),
        client
          .from("priba_site_catalog_appartements")
          .select("*")
          .eq("immeuble_id", typedProject.immeuble_id),
        client
          .from("priba_site_catalog_places_parking")
          .select("*")
          .eq("immeuble_id", typedProject.immeuble_id),
        client
          .from("priba_site_catalog_celliers")
          .select("*")
          .eq("immeuble_id", typedProject.immeuble_id),
      ]);

    if (mediaResult.error) {
      throw new Error(
        `Impossible de charger les médias du projet : ${mediaResult.error.message}`,
      );
    }
    if (appartementsResult.error) {
      throw new Error(
        `Impossible de charger les appartements du projet : ${appartementsResult.error.message}`,
      );
    }
    if (parkingsResult.error) {
      throw new Error(
        `Impossible de charger les places de parking du projet : ${parkingsResult.error.message}`,
      );
    }
    if (celliersResult.error) {
      throw new Error(
        `Impossible de charger les celliers du projet : ${celliersResult.error.message}`,
      );
    }

    return {
      project: typedProject,
      media: (mediaResult.data ?? []) as PribaSiteMediaRow[],
      units: {
        appartements: (appartementsResult.data ??
          []) as PribaSiteCatalogAppartementRow[],
        parkings: (parkingsResult.data ?? []) as PribaSiteCatalogParkingRow[],
        celliers: (celliersResult.data ?? []) as PribaSiteCatalogCellierRow[],
      },
    };
  }

  async function listSiteSettings(): Promise<Record<string, unknown>> {
    const { data, error } = await client.from("priba_site_settings").select("*");

    if (error) {
      throw new Error(
        `Impossible de charger les paramètres du site : ${error.message}`,
      );
    }

    const rows = (data ?? []) as { key: string; value: unknown }[];
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  }

  return {
    listPublishedProjects,
    getProjectDetailBySlug,
    listSiteSettings,
  };
}

export const catalogService = createCatalogService(supabase);
