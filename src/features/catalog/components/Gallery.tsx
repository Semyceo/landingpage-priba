import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PribaSiteMediaRow } from "@/types/database";

function mediaUrl(media: PribaSiteMediaRow): string {
  return media.external_url ?? media.storage_path ?? "";
}

export function Gallery({ photos }: { photos: PribaSiteMediaRow[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return null;
  }

  function close() {
    setActiveIndex(null);
  }

  function showPrevious() {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + photos.length) % photos.length,
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % photos.length,
    );
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") showPrevious();
    if (event.key === "ArrowRight") showNext();
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            <img
              src={mediaUrl(photo)}
              alt={photo.alt_text}
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visionneuse de photos"
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/95 p-4"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Fermer la visionneuse"
            className="absolute right-6 top-6 rounded-full bg-ivory/10 p-2 text-ivory hover:bg-ivory/20"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={showPrevious}
            aria-label="Photo précédente"
            className="absolute left-4 rounded-full bg-ivory/10 p-2 text-ivory hover:bg-ivory/20 sm:left-8"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <figure className="max-h-[85vh] max-w-4xl">
            <img
              src={mediaUrl(photos[activeIndex])}
              alt={photos[activeIndex].alt_text}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            {photos[activeIndex].caption && (
              <figcaption className="mt-4 text-center text-sm text-ivory/70">
                {photos[activeIndex].caption}
              </figcaption>
            )}
          </figure>

          <button
            type="button"
            onClick={showNext}
            aria-label="Photo suivante"
            className="absolute right-4 rounded-full bg-ivory/10 p-2 text-ivory hover:bg-ivory/20 sm:right-8"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
