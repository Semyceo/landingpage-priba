export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_MEDIA_FILE_SIZE_BYTES = 15 * 1024 * 1024;

export const ALLOWED_VIRTUAL_TOUR_EMBED_HOSTS = [
  "matterport.com",
  "kuula.co",
  "youtube.com",
  "youtu.be",
];

export function validateMediaFile(file: File): string | null {
  if (!ALLOWED_MEDIA_MIME_TYPES.includes(
    file.type as (typeof ALLOWED_MEDIA_MIME_TYPES)[number],
  )) {
    return "Format non autorisé. Utilisez une image JPEG, PNG, WebP ou un PDF.";
  }

  if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
    return "Le fichier dépasse la taille maximale autorisée de 15 Mo.";
  }

  if (file.size === 0) {
    return "Le fichier sélectionné est vide.";
  }

  return null;
}

const HOMEPAGE_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function validateHomepageImageFile(file: File): string | null {
  if (!HOMEPAGE_IMAGE_MIME_TYPES.includes(
    file.type as (typeof HOMEPAGE_IMAGE_MIME_TYPES)[number],
  )) {
    return "Format non autorisé. Utilisez une image JPEG, PNG ou WebP.";
  }

  if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
    return "Le fichier dépasse la taille maximale autorisée de 15 Mo.";
  }

  if (file.size === 0) {
    return "Le fichier sélectionné est vide.";
  }

  return null;
}

export function isAllowedVirtualTourEmbedUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      return false;
    }

    return ALLOWED_VIRTUAL_TOUR_EMBED_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}

export interface VirtualTourInput {
  tourType: "panorama" | "embed";
  hasFile: boolean;
  externalUrl?: string;
}

export function validateVirtualTourInput(
  input: VirtualTourInput,
): string | null {
  if (input.tourType === "panorama") {
    if (!input.hasFile) {
      return "Sélectionnez une image panoramique à téléverser.";
    }
    return null;
  }

  if (!input.externalUrl || input.externalUrl.trim().length === 0) {
    return "Renseignez l'URL de la visite virtuelle externe.";
  }

  if (!isAllowedVirtualTourEmbedUrl(input.externalUrl)) {
    return "L'URL doit provenir de Matterport, Kuula ou YouTube (https uniquement).";
  }

  return null;
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateSlug(slug: string): string | null {
  if (!slug || slug.trim().length === 0) {
    return "L'identifiant (slug) est obligatoire.";
  }

  if (!SLUG_PATTERN.test(slug)) {
    return "L'identifiant ne doit contenir que des lettres minuscules, des chiffres et des tirets (ex : residence-hedi-3).";
  }

  return null;
}
