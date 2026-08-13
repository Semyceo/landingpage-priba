import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Move, ZoomIn, ZoomOut } from "lucide-react";
import type { PribaSiteMediaRow } from "@/types/database";
import { toEmbeddableUrl } from "@/features/catalog/embedUrl";
import { mediaSrc } from "@/lib/media/mediaSrc";

const MIN_SCALE = 1;
const MAX_SCALE = 2.5;

function PanoramaViewer({ imageUrl, alt }: { imageUrl: string; alt: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragState = useRef<{ startX: number; startY: number; origin: { x: number; y: number } } | null>(null);

  function clampOffset(nextOffset: { x: number; y: number }, nextScale: number) {
    const container = containerRef.current;
    if (!container) return nextOffset;

    const maxOffsetX = (container.clientWidth * (nextScale - 1)) / 2;
    const maxOffsetY = (container.clientHeight * (nextScale - 1)) / 2;

    return {
      x: Math.min(maxOffsetX, Math.max(-maxOffsetX, nextOffset.x)),
      y: Math.min(maxOffsetY, Math.max(-maxOffsetY, nextOffset.y)),
    };
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    dragState.current = {
      startX: event.clientX,
      startY: event.clientY,
      origin: offset,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragState.current) return;
    const dx = event.clientX - dragState.current.startX;
    const dy = event.clientY - dragState.current.startY;
    setOffset(
      clampOffset(
        { x: dragState.current.origin.x + dx, y: dragState.current.origin.y + dy },
        scale,
      ),
    );
  }

  function handlePointerUp() {
    dragState.current = null;
  }

  function zoomBy(delta: number) {
    setScale((current) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, current + delta));
      setOffset((prevOffset) => clampOffset(prevOffset, next));
      return next;
    });
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-navy-deep">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="aspect-video cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <img
          src={imageUrl}
          alt={alt}
          draggable={false}
          className="h-full w-full object-cover"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transition: dragState.current ? "none" : "transform 0.2s ease-out",
          }}
        />
      </div>

      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          type="button"
          onClick={() => zoomBy(-0.25)}
          aria-label="Zoom arrière"
          className="rounded-full bg-ivory/90 p-2 text-navy hover:bg-ivory"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => zoomBy(0.25)}
          aria-label="Zoom avant"
          className="rounded-full bg-ivory/90 p-2 text-navy hover:bg-ivory"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>

      <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-ivory/90 px-3 py-1.5 text-xs font-medium text-navy">
        <Move className="h-3.5 w-3.5" aria-hidden="true" />
        Faites glisser pour explorer
      </div>
    </div>
  );
}

export function VirtualTourViewer({ tour }: { tour: PribaSiteMediaRow }) {
  if (tour.tour_type === "embed" && tour.external_url) {
    return (
      <div className="overflow-hidden rounded-3xl border border-line">
        <iframe
          src={toEmbeddableUrl(tour.external_url)}
          title={tour.caption ?? "Visite virtuelle"}
          className="aspect-video w-full"
          allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
          loading="lazy"
        />
      </div>
    );
  }

  const imageUrl = mediaSrc(tour);
  if (tour.tour_type === "panorama" && imageUrl) {
    return <PanoramaViewer imageUrl={imageUrl} alt={tour.alt_text} />;
  }

  return null;
}
