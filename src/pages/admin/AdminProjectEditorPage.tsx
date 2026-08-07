import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Star,
  Trash2,
} from "lucide-react";
import { adminService } from "@/features/admin/api/adminService";
import {
  validateMediaFile,
  validateSlug,
  validateVirtualTourInput,
} from "@/features/admin/validators";
import { LoadingState, ErrorState } from "@/components/ui/StateViews";
import type {
  FiltersConfig,
  MediaKind,
  PribaSiteMediaRow,
  PribaSiteProjectRow,
  TourType,
} from "@/types/database";

type MediaTab = Extract<MediaKind, "photo" | "plan" | "virtual_tour">;

const TAB_LABELS: Record<MediaTab, string> = {
  photo: "Photos",
  plan: "Plans",
  virtual_tour: "Visite virtuelle",
};

function mediaPreviewUrl(media: PribaSiteMediaRow, resolveStorageUrl: (path: string) => string) {
  if (media.external_url) return media.external_url;
  if (media.storage_path) return resolveStorageUrl(media.storage_path);
  return "";
}

export function AdminProjectEditorPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [project, setProject] = useState<PribaSiteProjectRow | null>(null);
  const [media, setMedia] = useState<PribaSiteMediaRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MediaTab>("photo");

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const [projectData, mediaData] = await Promise.all([
        adminService.getProjectById(projectId),
        adminService.listProjectMedia(projectId),
      ]);
      setProject(projectData);
      setMedia(mediaData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (isLoading) {
    return <LoadingState label="Chargement de la fiche…" />;
  }

  if (error && !project) {
    return <ErrorState message={error} />;
  }

  if (!project) {
    return <ErrorState message="Fiche introuvable." />;
  }

  const mediaOfActiveTab = media
    .filter((item) => item.kind === activeTab)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="space-y-10">
      <div>
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm text-stone hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au tableau de bord
        </Link>
      </div>

      {error && <ErrorState message={error} />}

      <h1 className="font-display text-3xl text-navy">
        Fiche vitrine — {project.slug}
      </h1>

      <ProjectDetailsForm
        project={project}
        onSaved={(updated) => setProject(updated)}
      />

      <div>
        <div className="flex gap-2 border-b border-line">
          {(Object.keys(TAB_LABELS) as MediaTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium ${
                activeTab === tab
                  ? "border-b-2 border-gold text-navy"
                  : "text-stone hover:text-navy"
              }`}
            >
              {TAB_LABELS[tab]} (
              {media.filter((item) => item.kind === tab).length})
            </button>
          ))}
        </div>

        <div className="mt-6">
          {activeTab === "virtual_tour" ? (
            <VirtualTourManager
              projectId={project.id}
              tours={mediaOfActiveTab}
              onChange={loadData}
            />
          ) : (
            <MediaManager
              projectId={project.id}
              kind={activeTab}
              items={mediaOfActiveTab}
              onChange={loadData}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectDetailsForm({
  project,
  onSaved,
}: {
  project: PribaSiteProjectRow;
  onSaved: (project: PribaSiteProjectRow) => void;
}) {
  const [slug, setSlug] = useState(project.slug);
  const [headline, setHeadline] = useState(project.headline);
  const [description, setDescription] = useState(project.description);
  const [highlightsText, setHighlightsText] = useState(
    project.highlights.join("\n"),
  );
  const [isPublished, setIsPublished] = useState(project.is_published);
  const [filtersConfig, setFiltersConfig] = useState<FiltersConfig>(
    project.filters_config,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function toggleFilter(key: keyof FiltersConfig) {
    setFiltersConfig((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage(null);

    const slugError = validateSlug(slug);
    if (slugError) {
      setFormError(slugError);
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      const updated = await adminService.updateProject(project.id, {
        slug,
        headline,
        description,
        highlights: highlightsText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        is_published: isPublished,
        filters_config: filtersConfig,
      });
      onSaved(updated);
      setSuccessMessage("Fiche enregistrée avec succès.");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-line bg-white p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-navy">Contenu de la fiche</h2>
        <label className="inline-flex items-center gap-2 text-sm text-stone">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(event) => setIsPublished(event.target.checked)}
            className="h-4 w-4 rounded border-line text-gold focus:ring-gold"
          />
          Publier sur le site
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="slug" className="text-sm font-medium text-navy">
            Identifiant (slug)
          </label>
          <input
            id="slug"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-2.5 text-sm text-navy"
          />
        </div>
        <div>
          <label htmlFor="headline" className="text-sm font-medium text-navy">
            Titre d'accroche
          </label>
          <input
            id="headline"
            value={headline}
            onChange={(event) => setHeadline(event.target.value)}
            className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-2.5 text-sm text-navy"
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-medium text-navy">
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-2.5 text-sm text-navy"
        />
      </div>

      <div>
        <label htmlFor="highlights" className="text-sm font-medium text-navy">
          Points forts (un par ligne)
        </label>
        <textarea
          id="highlights"
          rows={4}
          value={highlightsText}
          onChange={(event) => setHighlightsText(event.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-2.5 text-sm text-navy"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-navy">Filtres visiteurs</p>
        <p className="mt-1 text-xs text-stone">
          Contrôle ce que les visiteurs peuvent voir/filtrer sur la fiche de ce projet.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(
            [
              { key: "showPrice", label: "Afficher les prix" },
              { key: "floorFilter", label: "Filtre par étage" },
              { key: "typeFilter", label: "Filtre par type (S+1, S+2…)" },
              { key: "surfaceSort", label: "Tri par surface" },
            ] as { key: keyof FiltersConfig; label: string }[]
          ).map(({ key, label }) => (
            <label
              key={key}
              className="inline-flex items-center gap-2 text-sm text-stone"
            >
              <input
                type="checkbox"
                checked={filtersConfig[key]}
                onChange={() => toggleFilter(key)}
                className="h-4 w-4 rounded border-line text-gold focus:ring-gold"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {formError && <p className="text-sm text-red-600">{formError}</p>}
      {successMessage && (
        <p className="text-sm text-emerald-600">{successMessage}</p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-ivory hover:bg-navy-light disabled:opacity-60"
      >
        {isSaving ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}

function MediaManager({
  projectId,
  kind,
  items,
  onChange,
}: {
  projectId: string;
  kind: "photo" | "plan";
  items: PribaSiteMediaRow[];
  onChange: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [detail, setDetail] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setUploadError(null);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setUploadError("Sélectionnez un fichier à téléverser.");
      return;
    }

    const fileError = validateMediaFile(file);
    if (fileError) {
      setUploadError(fileError);
      return;
    }

    if (!altText.trim()) {
      setUploadError("Le texte alternatif est obligatoire pour l'accessibilité.");
      return;
    }

    setIsUploading(true);
    try {
      const storagePath = await adminService.uploadMediaFile(projectId, file);
      await adminService.createMediaRow({
        project_id: projectId,
        kind,
        storage_path: storagePath,
        alt_text: altText.trim(),
        category: kind === "photo" ? detail || null : null,
        unit_type: kind === "plan" ? detail || null : null,
        is_published: true,
        is_cover: false,
        display_order: items.length + 1,
      });
      setFile(null);
      setAltText("");
      setDetail("");
      onChange();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(item: PribaSiteMediaRow) {
    await adminService.deleteMedia(item);
    onChange();
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    await adminService.swapMediaDisplayOrder(items[index], items[targetIndex]);
    onChange();
  }

  async function handleSetCover(item: PribaSiteMediaRow) {
    const currentCover = items.find((i) => i.is_cover) ?? null;
    await adminService.setCoverMedia(item.id, currentCover?.id ?? null);
    onChange();
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleUpload}
        className="grid gap-4 rounded-2xl border border-dashed border-line bg-ivory-soft p-6 sm:grid-cols-2"
      >
        <div>
          <label className="text-sm font-medium text-navy">Fichier</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFileChange}
            className="mt-2 w-full text-sm text-stone"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-navy">
            {kind === "photo" ? "Catégorie (ex : facade, interior)" : "Typologie (ex : s+2)"}
          </label>
          <input
            value={detail}
            onChange={(event) => setDetail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-navy"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-navy">
            Texte alternatif (description pour l'accessibilité)
          </label>
          <input
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-navy"
          />
        </div>

        {uploadError && (
          <p className="text-sm text-red-600 sm:col-span-2">{uploadError}</p>
        )}

        <button
          type="submit"
          disabled={isUploading}
          className="inline-flex items-center gap-2 self-start rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-ivory hover:bg-gold-light disabled:opacity-60 sm:col-span-2"
        >
          <ImagePlus className="h-4 w-4" />
          {isUploading ? "Envoi…" : "Ajouter"}
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-line bg-white"
          >
            <div className="relative aspect-[4/3] bg-ivory-soft">
              <img
                src={mediaPreviewUrl(item, adminService.getMediaPublicUrl)}
                alt={item.alt_text}
                className="h-full w-full object-cover"
              />
              {item.is_cover && (
                <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-1 text-xs font-medium text-navy">
                  Couverture
                </span>
              )}
            </div>
            <div className="space-y-2 p-4">
              <p className="truncate text-sm text-navy">{item.alt_text}</p>
              <div className="flex items-center justify-between text-stone">
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Monter"
                    onClick={() => handleMove(index, -1)}
                    className="rounded-full p-1.5 hover:bg-ivory-soft"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Descendre"
                    onClick={() => handleMove(index, 1)}
                    className="rounded-full p-1.5 hover:bg-ivory-soft"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex gap-1">
                  {kind === "photo" && (
                    <button
                      type="button"
                      aria-label="Définir comme couverture"
                      onClick={() => handleSetCover(item)}
                      className={`rounded-full p-1.5 hover:bg-ivory-soft ${
                        item.is_cover ? "text-gold" : ""
                      }`}
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Supprimer"
                    onClick={() => handleDelete(item)}
                    className="rounded-full p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VirtualTourManager({
  projectId,
  tours,
  onChange,
}: {
  projectId: string;
  tours: PribaSiteMediaRow[];
  onChange: () => void;
}) {
  const [tourType, setTourType] = useState<TourType>("panorama");
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validateVirtualTourInput({
      tourType,
      hasFile: Boolean(file),
      externalUrl,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    if (tourType === "panorama" && file) {
      const fileError = validateMediaFile(file);
      if (fileError) {
        setFormError(fileError);
        return;
      }
    }

    setFormError(null);
    setIsSaving(true);
    try {
      let storagePath: string | null = null;
      if (tourType === "panorama" && file) {
        storagePath = await adminService.uploadMediaFile(projectId, file);
      }

      await adminService.createMediaRow({
        project_id: projectId,
        kind: "virtual_tour",
        tour_type: tourType,
        storage_path: tourType === "panorama" ? storagePath : null,
        external_url: tourType === "embed" ? externalUrl.trim() : null,
        alt_text: altText.trim() || "Visite virtuelle",
        is_published: true,
        display_order: tours.length + 1,
      });

      setFile(null);
      setExternalUrl("");
      setAltText("");
      onChange();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: PribaSiteMediaRow) {
    await adminService.deleteMedia(item);
    onChange();
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-dashed border-line bg-ivory-soft p-6"
      >
        <div className="flex gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name="tourType"
              checked={tourType === "panorama"}
              onChange={() => setTourType("panorama")}
            />
            Image panoramique (upload)
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name="tourType"
              checked={tourType === "embed"}
              onChange={() => setTourType("embed")}
            />
            Lien externe (Matterport / Kuula / YouTube)
          </label>
        </div>

        {tourType === "panorama" ? (
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="w-full text-sm text-stone"
          />
        ) : (
          <input
            type="url"
            placeholder="https://my.matterport.com/show/?m=..."
            value={externalUrl}
            onChange={(event) => setExternalUrl(event.target.value)}
            className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-navy"
          />
        )}

        <input
          placeholder="Texte alternatif / légende"
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-navy"
        />

        {formError && <p className="text-sm text-red-600">{formError}</p>}

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-ivory hover:bg-gold-light disabled:opacity-60"
        >
          {isSaving ? "Enregistrement…" : "Ajouter la visite virtuelle"}
        </button>
      </form>

      <div className="space-y-3">
        {tours.map((tour) => (
          <div
            key={tour.id}
            className="flex items-center justify-between rounded-2xl border border-line bg-white p-4"
          >
            <div>
              <p className="text-sm font-medium text-navy">
                {tour.tour_type === "panorama" ? "Panorama" : "Lien externe"}
              </p>
              <p className="text-xs text-stone">{tour.alt_text}</p>
            </div>
            <button
              type="button"
              aria-label="Supprimer"
              onClick={() => handleDelete(tour)}
              className="rounded-full p-2 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
