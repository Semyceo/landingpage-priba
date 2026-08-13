import { useId, useRef, useState, type ChangeEvent } from "react";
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
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const previewSrc = resolveMediaUrl(image, adminService.getMediaPublicUrl);

  async function replaceWithFile(file: File) {
    const fileError = validateHomepageImageFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setError(null);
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    void replaceWithFile(selected);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-navy">{label}</p>
      <div className="overflow-hidden rounded-2xl border border-line bg-ivory-soft">
        {previewSrc && (
          <img
            src={previewSrc}
            alt={image.alt || ""}
            className="aspect-[16/9] h-full w-full object-cover"
          />
        )}
        <div className="flex flex-col gap-3 border-t border-line bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-stone">
            JPEG, PNG ou WebP — la photo est mise à jour dès que vous la
            choisissez.
          </p>
          <label
            htmlFor={inputId}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-ivory hover:bg-gold-light sm:self-auto ${
              isUploading ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            {isUploading ? "Envoi…" : "Changer la photo"}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isUploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
