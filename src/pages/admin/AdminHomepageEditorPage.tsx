import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { adminService } from "@/features/admin/api/adminService";
import { HomepageImageSlot } from "@/features/admin/components/HomepageImageSlot";
import { LoadingState, ErrorState } from "@/components/ui/StateViews";
import {
  getCompanyStorySettings,
  getCtaSettings,
  getEngagementsSettings,
  getFeaturedProjectsSettings,
  getHeroSettings,
  getSeoHomeSettings,
  getStatsSettings,
  type CompanyStorySettings,
  type CtaSettings,
  type EngagementsSettings,
  type FeaturedProjectsSettings,
  type HeroSettings,
  type SeoHomeSettings,
  type SiteImage,
  type StatItem,
} from "@/features/catalog/settingsTypes";

function settingsMap(
  rows: { key: string; value: unknown }[],
): Record<string, unknown> {
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

function padStats(stats: StatItem[]): StatItem[] {
  const next = stats.slice(0, 4);
  while (next.length < 4) {
    next.push({ label: "", value: "" });
  }
  return next;
}

function padEngagements(items: EngagementsSettings["items"]) {
  const next = items.slice(0, 3);
  while (next.length < 3) {
    next.push({ title: "", description: "" });
  }
  return next;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-2.5 text-sm text-navy";
const labelClass = "text-sm font-medium text-navy";

export function AdminHomepageEditorPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hero, setHero] = useState<HeroSettings | null>(null);
  const [story, setStory] = useState<CompanyStorySettings | null>(null);
  const [stats, setStats] = useState<StatItem[]>([]);
  const [featured, setFeatured] = useState<FeaturedProjectsSettings | null>(
    null,
  );
  const [engagements, setEngagements] = useState<EngagementsSettings | null>(
    null,
  );
  const [cta, setCta] = useState<CtaSettings | null>(null);
  const [seo, setSeo] = useState<SeoHomeSettings | null>(null);

  useEffect(() => {
    let isMounted = true;

    adminService
      .listAllSettings()
      .then((rows) => {
        if (!isMounted) return;
        const map = settingsMap(rows);
        setHero(getHeroSettings(map));
        setStory(getCompanyStorySettings(map));
        setStats(padStats(getStatsSettings(map)));
        setFeatured(getFeaturedProjectsSettings(map));
        setEngagements({
          ...getEngagementsSettings(map),
          items: padEngagements(getEngagementsSettings(map).items),
        });
        setCta(getCtaSettings(map));
        setSeo(getSeoHomeSettings(map));
      })
      .catch((err: Error) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return <LoadingState label="Chargement de la page d'accueil…" />;
  }

  if (error || !hero || !story || !featured || !engagements || !cta || !seo) {
    return <ErrorState message={error ?? "Impossible de charger le contenu."} />;
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl text-navy">Page d'accueil</h1>
        <p className="mt-2 max-w-2xl text-sm text-stone">
          Modifiez uniquement les textes et les deux photos de l'accueil. La
          structure de la page (sections, couleurs, boutons) reste fixe.
        </p>
      </div>

      <HeroSection
        value={hero}
        onChange={setHero}
      />
      <StorySection value={story} onChange={setStory} />
      <StatsSection value={stats} onChange={setStats} />
      <FeaturedSection value={featured} onChange={setFeatured} />
      <EngagementsSection value={engagements} onChange={setEngagements} />
      <CtaSection value={cta} onChange={setCta} />
      <SeoSection value={seo} onChange={setSeo} />
    </div>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-2xl border border-line bg-white p-6">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      {children}
    </section>
  );
}

function SaveButton({
  label,
  isSaving,
}: {
  label: string;
  isSaving: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={isSaving}
      className="rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-ivory hover:bg-navy-light disabled:opacity-60"
    >
      {isSaving ? "Enregistrement…" : label}
    </button>
  );
}

function Feedback({
  error,
  success,
}: {
  error: string | null;
  success: string | null;
}) {
  return (
    <>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-600">{success}</p>}
    </>
  );
}

function useSectionSave<T>(key: string, value: T) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function save() {
    setError(null);
    setSuccess(null);
    setIsSaving(true);
    try {
      await adminService.upsertSetting(key, value);
      setSuccess("Enregistré.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsSaving(false);
    }
  }

  return { isSaving, error, success, save };
}

async function persistImage(
  key: string,
  nextValue: unknown,
): Promise<void> {
  await adminService.upsertSetting(key, nextValue);
}

function HeroSection({
  value,
  onChange,
}: {
  value: HeroSettings;
  onChange: (value: HeroSettings) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave("hero", value);

  async function handleImageReplaced(image: SiteImage) {
    const next = { ...value, image };
    onChange(next);
    await persistImage("hero", next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  return (
    <SectionCard title="Bandeau d'accueil (hero)">
      <HomepageImageSlot
        label="Photo de fond"
        image={value.image}
        onReplaced={handleImageReplaced}
      />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="hero-eyebrow" className={labelClass}>
            Surtitre
          </label>
          <input
            id="hero-eyebrow"
            value={value.eyebrow}
            onChange={(event) =>
              onChange({ ...value, eyebrow: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hero-title-1" className={labelClass}>
              Titre — ligne 1
            </label>
            <input
              id="hero-title-1"
              value={value.title_line_1}
              onChange={(event) =>
                onChange({ ...value, title_line_1: event.target.value })
              }
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="hero-title-2" className={labelClass}>
              Titre — ligne 2
            </label>
            <input
              id="hero-title-2"
              value={value.title_line_2}
              onChange={(event) =>
                onChange({ ...value, title_line_2: event.target.value })
              }
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="hero-subtitle" className={labelClass}>
            Sous-titre
          </label>
          <textarea
            id="hero-subtitle"
            rows={3}
            value={value.subtitle}
            onChange={(event) =>
              onChange({ ...value, subtitle: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="hero-alt" className={labelClass}>
            Texte alternatif de la photo
          </label>
          <input
            id="hero-alt"
            value={value.image.alt}
            onChange={(event) =>
              onChange({
                ...value,
                image: { ...value.image, alt: event.target.value },
              })
            }
            className={fieldClass}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hero-cta-primary" className={labelClass}>
              Bouton principal
            </label>
            <input
              id="hero-cta-primary"
              value={value.cta_primary}
              onChange={(event) =>
                onChange({ ...value, cta_primary: event.target.value })
              }
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="hero-cta-secondary" className={labelClass}>
              Bouton secondaire
            </label>
            <input
              id="hero-cta-secondary"
              value={value.cta_secondary}
              onChange={(event) =>
                onChange({ ...value, cta_secondary: event.target.value })
              }
              className={fieldClass}
            />
          </div>
        </div>
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer le hero" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}

function StorySection({
  value,
  onChange,
}: {
  value: CompanyStorySettings;
  onChange: (value: CompanyStorySettings) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave(
    "company_story",
    value,
  );

  async function handleImageReplaced(image: SiteImage) {
    const next = { ...value, image };
    onChange(next);
    await persistImage("company_story", next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  return (
    <SectionCard title="Notre histoire">
      <HomepageImageSlot
        label="Photo de la section"
        image={value.image}
        onReplaced={handleImageReplaced}
      />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="story-eyebrow" className={labelClass}>
            Surtitre
          </label>
          <input
            id="story-eyebrow"
            value={value.eyebrow}
            onChange={(event) =>
              onChange({ ...value, eyebrow: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="story-title" className={labelClass}>
            Titre
          </label>
          <input
            id="story-title"
            value={value.title}
            onChange={(event) =>
              onChange({ ...value, title: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="story-body" className={labelClass}>
            Texte
          </label>
          <textarea
            id="story-body"
            rows={6}
            value={value.body}
            onChange={(event) =>
              onChange({ ...value, body: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="story-alt" className={labelClass}>
            Texte alternatif de la photo
          </label>
          <input
            id="story-alt"
            value={value.image.alt}
            onChange={(event) =>
              onChange({
                ...value,
                image: { ...value.image, alt: event.target.value },
              })
            }
            className={fieldClass}
          />
        </div>
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer l'histoire" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}

function StatsSection({
  value,
  onChange,
}: {
  value: StatItem[];
  onChange: (value: StatItem[]) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave("stats", value);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  function updateStat(index: number, patch: Partial<StatItem>) {
    onChange(
      value.map((stat, current) =>
        current === index ? { ...stat, ...patch } : stat,
      ),
    );
  }

  return (
    <SectionCard title="Chiffres clés">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {value.map((stat, index) => (
            <div key={index} className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={`stat-value-${index}`} className={labelClass}>
                  Valeur {index + 1}
                </label>
                <input
                  id={`stat-value-${index}`}
                  value={stat.value}
                  onChange={(event) =>
                    updateStat(index, { value: event.target.value })
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor={`stat-label-${index}`} className={labelClass}>
                  Libellé {index + 1}
                </label>
                <input
                  id={`stat-label-${index}`}
                  value={stat.label}
                  onChange={(event) =>
                    updateStat(index, { label: event.target.value })
                  }
                  className={fieldClass}
                />
              </div>
            </div>
          ))}
        </div>
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer les chiffres" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}

function FeaturedSection({
  value,
  onChange,
}: {
  value: FeaturedProjectsSettings;
  onChange: (value: FeaturedProjectsSettings) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave(
    "featured_projects",
    value,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  return (
    <SectionCard title="Projets mis en avant">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="featured-eyebrow" className={labelClass}>
            Surtitre
          </label>
          <input
            id="featured-eyebrow"
            value={value.eyebrow}
            onChange={(event) =>
              onChange({ ...value, eyebrow: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="featured-title" className={labelClass}>
            Titre
          </label>
          <input
            id="featured-title"
            value={value.title}
            onChange={(event) =>
              onChange({ ...value, title: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="featured-subtitle" className={labelClass}>
            Sous-titre
          </label>
          <textarea
            id="featured-subtitle"
            rows={3}
            value={value.subtitle}
            onChange={(event) =>
              onChange({ ...value, subtitle: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer les projets" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}

function EngagementsSection({
  value,
  onChange,
}: {
  value: EngagementsSettings;
  onChange: (value: EngagementsSettings) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave(
    "engagements",
    value,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  function updateItem(
    index: number,
    patch: Partial<EngagementsSettings["items"][number]>,
  ) {
    onChange({
      ...value,
      items: value.items.map((item, current) =>
        current === index ? { ...item, ...patch } : item,
      ),
    });
  }

  return (
    <SectionCard title="Engagements">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="eng-eyebrow" className={labelClass}>
            Surtitre
          </label>
          <input
            id="eng-eyebrow"
            value={value.eyebrow}
            onChange={(event) =>
              onChange({ ...value, eyebrow: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="eng-title" className={labelClass}>
            Titre
          </label>
          <input
            id="eng-title"
            value={value.title}
            onChange={(event) =>
              onChange({ ...value, title: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        {value.items.map((item, index) => (
          <div key={index} className="space-y-3 rounded-xl border border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone">
              Carte {index + 1}
            </p>
            <div>
              <label htmlFor={`eng-item-title-${index}`} className={labelClass}>
                Titre de la carte
              </label>
              <input
                id={`eng-item-title-${index}`}
                value={item.title}
                onChange={(event) =>
                  updateItem(index, { title: event.target.value })
                }
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`eng-item-body-${index}`} className={labelClass}>
                Texte de la carte
              </label>
              <textarea
                id={`eng-item-body-${index}`}
                rows={3}
                value={item.description}
                onChange={(event) =>
                  updateItem(index, { description: event.target.value })
                }
                className={fieldClass}
              />
            </div>
          </div>
        ))}
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer les engagements" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}

function CtaSection({
  value,
  onChange,
}: {
  value: CtaSettings;
  onChange: (value: CtaSettings) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave("cta", value);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  return (
    <SectionCard title="Bandeau final">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="cta-title" className={labelClass}>
            Titre
          </label>
          <input
            id="cta-title"
            value={value.title}
            onChange={(event) =>
              onChange({ ...value, title: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="cta-body" className={labelClass}>
            Texte
          </label>
          <textarea
            id="cta-body"
            rows={3}
            value={value.body}
            onChange={(event) =>
              onChange({ ...value, body: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer le bandeau" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}

function SeoSection({
  value,
  onChange,
}: {
  value: SeoHomeSettings;
  onChange: (value: SeoHomeSettings) => void;
}) {
  const { isSaving, error, success, save } = useSectionSave("seo_home", value);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save();
  }

  return (
    <SectionCard title="Référencement Google">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="seo-title" className={labelClass}>
            Titre de la page
          </label>
          <input
            id="seo-title"
            value={value.title}
            onChange={(event) =>
              onChange({ ...value, title: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="seo-description" className={labelClass}>
            Description
          </label>
          <textarea
            id="seo-description"
            rows={3}
            value={value.description}
            onChange={(event) =>
              onChange({ ...value, description: event.target.value })
            }
            className={fieldClass}
          />
        </div>
        <Feedback error={error} success={success} />
        <SaveButton label="Enregistrer le référencement" isSaving={isSaving} />
      </form>
    </SectionCard>
  );
}
