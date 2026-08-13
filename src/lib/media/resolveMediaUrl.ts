export const MEDIA_BUCKET = "priba-site-media";

type MediaSource = {
  external_url?: string | null;
  storage_path?: string | null;
};

function isBrowserUsableSrc(value: string): boolean {
  return /^(https?:\/\/|\/)/i.test(value);
}

/**
 * Transforme un média CMS en `src` affichable par le navigateur.
 *
 * Les fichiers uploadés en admin sont stockés avec un `storage_path` relatif
 * (`{projectId}/{uuid}-fichier.jpg`). L'utiliser tel quel comme `src` pointe
 * vers le domaine du site (404). Il faut le convertir en URL publique du
 * bucket `priba-site-media`. Les `external_url` (démo, CDN, embeds) restent
 * inchangées.
 */
export function resolveMediaUrl(
  media: MediaSource,
  toPublicUrl: (storagePath: string) => string,
): string {
  const external = media.external_url?.trim();
  if (external) return external;

  const path = media.storage_path?.trim();
  if (!path) return "";
  if (isBrowserUsableSrc(path)) return path;
  return toPublicUrl(path);
}
