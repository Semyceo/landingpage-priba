import { useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus } from "lucide-react";
import { adminService } from "@/features/admin/api/adminService";
import { validateHomepageImageFile } from "@/features/admin/validators";
import { resolveMediaUrl } from "@/lib/media/resolveMediaUrl";
import type { SiteImage } from "@/features/catalog/settingsTypes";

interface HomepageImageSlotProps {
  label: string;
  image: SiteImage;
  onReplaced: (image: SiteImage) => void;
}

export function HomepageImageSlot({
  label,
  image,
  onReplaced,
}: HomepageImageSlotProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const previewSrc = resolveMediaUrl(image, adminService.getMediaPublicUrl);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setError(selected ? validateHomepageImageFile(selected) : null);
  }

  async function handleReplace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setError("Sélectionnez un fichier à téléverser.");
      return;
    }

    const fileError = validateHomepageImageFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setIsUploading(true);
    try {
      const storagePath = await adminService.replaceHomepageImage(
        image.storage_path,
        file,
      );
      onReplaced({
        storage_path: storagePath,
        external_url: null,
        alt: image.alt,
      });
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-navy">{label}</p>
      {previewSrc && (
        <div className="overflow-hidden rounded-2xl border border-line bg-ivory-soft">
          <img
            src={previewSrc}
            alt={image.alt || ""}
            className="aspect-[16/9] h-full w-full object-cover"
          />
        </div>
      )}
      <form onSubmit={handleReplace} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor={`file-${label}`} className="text-sm font-medium text-navy">
            Nouveau fichier
          </label>
          <input
            id={`file-${label}`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="mt-2 w-full text-sm text-stone"
          />
        </div>
        <button
          type="submit"
          disabled={isUploading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-ivory hover:bg-gold-light disabled:opacity-60"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          {isUploading ? "Envoi…" : "Remplacer"}
        </button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
