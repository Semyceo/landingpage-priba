import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import type {
  ImmeubleRow,
  PribaSiteMediaInsert,
  PribaSiteMediaRow,
  PribaSiteMediaUpdate,
  PribaSiteProjectInsert,
  PribaSiteProjectRow,
  PribaSiteProjectUpdate,
  PribaSiteSettingsRow,
} from "@/types/database";
import { MEDIA_BUCKET } from "@/lib/media/resolveMediaUrl";

export function createAdminService(client: SupabaseClient) {
  async function listPribaImmeubles(): Promise<ImmeubleRow[]> {
    const { data, error } = await client
      .from("immeubles")
      .select("id, nom_projet, adresse, statut, entreprise")
      .eq("entreprise", "priba")
      .order("nom_projet", { ascending: true });

    if (error) {
      throw new Error(
        `Impossible de charger les immeubles PRIBA : ${error.message}`,
      );
    }

    return (data ?? []) as ImmeubleRow[];
  }

  async function listAllProjects(): Promise<PribaSiteProjectRow[]> {
    const { data, error } = await client
      .from("priba_site_projects")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      throw new Error(
        `Impossible de charger les fiches vitrine : ${error.message}`,
      );
    }

    return (data ?? []) as PribaSiteProjectRow[];
  }

  async function getProjectById(
    id: string,
  ): Promise<PribaSiteProjectRow | null> {
    const { data, error } = await client
      .from("priba_site_projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Impossible de charger la fiche vitrine : ${error.message}`,
      );
    }

    return (data as PribaSiteProjectRow | null) ?? null;
  }

  async function createProject(
    payload: PribaSiteProjectInsert,
  ): Promise<PribaSiteProjectRow> {
    const { data, error } = await client
      .from("priba_site_projects")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Impossible de créer la fiche vitrine : ${error.message}`);
    }

    return data as PribaSiteProjectRow;
  }

  async function updateProject(
    id: string,
    payload: PribaSiteProjectUpdate,
  ): Promise<PribaSiteProjectRow> {
    const { data, error } = await client
      .from("priba_site_projects")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(
        `Impossible de mettre à jour la fiche vitrine : ${error.message}`,
      );
    }

    return data as PribaSiteProjectRow;
  }

  async function listProjectMedia(
    projectId: string,
  ): Promise<PribaSiteMediaRow[]> {
    const { data, error } = await client
      .from("priba_site_media")
      .select("*")
      .eq("project_id", projectId)
      .order("display_order", { ascending: true });

    if (error) {
      throw new Error(
        `Impossible de charger les médias de la fiche : ${error.message}`,
      );
    }

    return (data ?? []) as PribaSiteMediaRow[];
  }

  function sanitizeFileName(fileName: string): string {
    return fileName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9.\-_]/g, "-");
  }

  async function uploadMediaFile(
    projectId: string,
    file: File,
  ): Promise<string> {
    const path = `${projectId}/${crypto.randomUUID()}-${sanitizeFileName(file.name)}`;

    const { error } = await client.storage
      .from(MEDIA_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (error) {
      throw new Error(`Échec de l'envoi du fichier : ${error.message}`);
    }

    return path;
  }

  function getMediaPublicUrl(storagePath: string): string {
    const { data } = client.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);
    return data.publicUrl;
  }

  async function deleteMediaFile(storagePath: string): Promise<void> {
    const { error } = await client.storage
      .from(MEDIA_BUCKET)
      .remove([storagePath]);

    if (error) {
      throw new Error(
        `Impossible de supprimer le fichier du stockage : ${error.message}`,
      );
    }
  }

  async function createMediaRow(
    payload: PribaSiteMediaInsert,
  ): Promise<PribaSiteMediaRow> {
    const { data, error } = await client
      .from("priba_site_media")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Impossible d'enregistrer le média : ${error.message}`);
    }

    return data as PribaSiteMediaRow;
  }

  async function updateMediaRow(
    id: string,
    payload: PribaSiteMediaUpdate,
  ): Promise<PribaSiteMediaRow> {
    const { data, error } = await client
      .from("priba_site_media")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(
        `Impossible de mettre à jour le média : ${error.message}`,
      );
    }

    return data as PribaSiteMediaRow;
  }

  async function deleteMediaRow(id: string): Promise<void> {
    const { error } = await client.from("priba_site_media").delete().eq("id", id);

    if (error) {
      throw new Error(`Impossible de supprimer le média : ${error.message}`);
    }
  }

  async function deleteMedia(media: PribaSiteMediaRow): Promise<void> {
    if (media.storage_path) {
      await deleteMediaFile(media.storage_path);
    }
    await deleteMediaRow(media.id);
  }

  async function swapMediaDisplayOrder(
    a: PribaSiteMediaRow,
    b: PribaSiteMediaRow,
  ): Promise<void> {
    await Promise.all([
      updateMediaRow(a.id, { display_order: b.display_order }),
      updateMediaRow(b.id, { display_order: a.display_order }),
    ]);
  }

  async function setCoverMedia(
    mediaId: string,
    previousCoverId: string | null,
  ): Promise<void> {
    if (previousCoverId && previousCoverId !== mediaId) {
      await updateMediaRow(previousCoverId, { is_cover: false });
    }
    await updateMediaRow(mediaId, { is_cover: true });
  }

  async function listAllSettings(): Promise<PribaSiteSettingsRow[]> {
    const { data, error } = await client.from("priba_site_settings").select("*");

    if (error) {
      throw new Error(
        `Impossible de charger les paramètres du site : ${error.message}`,
      );
    }

    return (data ?? []) as PribaSiteSettingsRow[];
  }

  async function upsertSetting(key: string, value: unknown): Promise<void> {
    const { error } = await client
      .from("priba_site_settings")
      .upsert({ key, value }, { onConflict: "key" });

    if (error) {
      throw new Error(
        `Impossible d'enregistrer le paramètre « ${key} » : ${error.message}`,
      );
    }
  }

  async function replaceHomepageImage(
    currentStoragePath: string | null,
    file: File,
  ): Promise<string> {
    const path = await uploadMediaFile("homepage", file);
    if (currentStoragePath) {
      await deleteMediaFile(currentStoragePath);
    }
    return path;
  }

  return {
    listPribaImmeubles,
    listAllProjects,
    getProjectById,
    createProject,
    updateProject,
    listProjectMedia,
    uploadMediaFile,
    getMediaPublicUrl,
    deleteMediaFile,
    createMediaRow,
    updateMediaRow,
    deleteMediaRow,
    deleteMedia,
    swapMediaDisplayOrder,
    setCoverMedia,
    listAllSettings,
    upsertSetting,
    replaceHomepageImage,
  };
}

export const adminService = createAdminService(supabase);
