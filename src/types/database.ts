/**
 * Typage minimal et explicite du schéma Supabase réellement consommé par le
 * site vitrine PRIBA : les 3 tables CMS et les 4 vues publiques curées.
 *
 * On ne génère volontairement pas les types de l'intégralité du schéma ERP
 * (CRM_PRIBA_HBA) : seules les tables/vues listées ci-dessous sont
 * accessibles depuis ce projet, conformément à la politique d'exposition
 * minimale définie dans supabase/migrations.
 */

export type MediaKind = "photo" | "plan" | "virtual_tour";
export type TourType = "panorama" | "embed";

export interface FiltersConfig {
  showPrice: boolean;
  floorFilter: boolean;
  typeFilter: boolean;
  surfaceSort: boolean;
}

/**
 * Le prix est masqué par défaut côté visiteurs : il ne s'affiche que si un
 * membre de PRIBA coche explicitement « Afficher les prix » sur la fiche du
 * projet. Les trois filtres, eux, sont proposés par défaut.
 */
export const DEFAULT_FILTERS_CONFIG: FiltersConfig = {
  showPrice: false,
  floorFilter: true,
  typeFilter: true,
  surfaceSort: true,
};

export interface PribaSiteProjectRow {
  id: string;
  immeuble_id: string;
  slug: string;
  headline: string;
  description: string;
  highlights: string[];
  is_published: boolean;
  display_order: number;
  filters_config: FiltersConfig;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export type PribaSiteProjectInsert = Partial<
  Omit<PribaSiteProjectRow, "id" | "created_at" | "updated_at">
> &
  Pick<PribaSiteProjectRow, "immeuble_id" | "slug">;

export type PribaSiteProjectUpdate = Partial<
  Omit<PribaSiteProjectRow, "id" | "created_at" | "updated_at">
>;

export interface PribaSiteMediaRow {
  id: string;
  project_id: string;
  kind: MediaKind;
  category: string | null;
  unit_type: string | null;
  storage_path: string | null;
  external_url: string | null;
  tour_type: TourType | null;
  alt_text: string;
  caption: string | null;
  is_cover: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export type PribaSiteMediaInsert = Partial<
  Omit<PribaSiteMediaRow, "id" | "created_at" | "updated_at">
> &
  Pick<PribaSiteMediaRow, "project_id" | "kind" | "alt_text">;

export type PribaSiteMediaUpdate = Partial<
  Omit<PribaSiteMediaRow, "id" | "created_at" | "updated_at">
>;

export interface PribaSiteSettingsRow {
  key: string;
  value: unknown;
  updated_at: string;
  updated_by: string | null;
}

export type PribaSiteSettingsUpdate = Pick<PribaSiteSettingsRow, "value">;

export interface PribaSiteCatalogImmeubleRow {
  immeuble_id: string;
  project_id: string;
  slug: string;
  nom_projet: string;
  adresse: string | null;
  statut: string | null;
  nombre_blocs: number | null;
  nombre_etages: number | null;
  nombre_sous_sol: number | null;
  surface_batis: number | null;
  date_debut: string | null;
  date_fin_prevue: string | null;
  headline: string;
  description: string;
  highlights: string[];
  display_order: number;
  filters_config: FiltersConfig;
  cover_image_url: string | null;
  cover_image_alt: string | null;
}

export interface PribaSiteCatalogAppartementRow {
  id: string;
  immeuble_id: string;
  reference: string | null;
  bloc: string | null;
  etage: number | null;
  surface: number | null;
  type_appartement: string | null;
  orientation: string | null;
  prix_vente_ttc: number | null;
  statut: string | null;
}

export interface PribaSiteCatalogParkingRow {
  id: string;
  immeuble_id: string;
  reference: string | null;
  bloc: string | null;
  prix_vente: number | null;
  statut: string | null;
}

export interface PribaSiteCatalogCellierRow {
  id: string;
  immeuble_id: string;
  reference: string | null;
  bloc: string | null;
  surface: number | null;
  prix_vente_ttc: number | null;
  statut: string | null;
}

/**
 * Sous-ensemble minimal de la table ERP `immeubles`, utilisé uniquement par
 * l'admin PRIBA (utilisateur authentifié de l'entreprise) pour lister les
 * immeubles disponibles et leur associer une fiche vitrine. L'accès réel est
 * gouverné par les politiques RLS déjà existantes sur cette table ERP.
 */
export interface ImmeubleRow {
  id: string;
  nom_projet: string;
  adresse: string | null;
  statut: string | null;
  entreprise: string;
}

