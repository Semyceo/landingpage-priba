export interface SiteImage {
  storage_path: string | null;
  external_url: string | null;
  alt: string;
}

export interface HeroSettings {
  eyebrow: string;
  title_line_1: string;
  title_line_2: string;
  subtitle: string;
  cta_primary: string;
  cta_secondary: string;
  image: SiteImage;
}

export interface CompanyStorySettings {
  eyebrow: string;
  title: string;
  body: string;
  image: SiteImage;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface ContactSettings {
  phone: string;
  email: string;
  address: string;
}

export interface FeaturedProjectsSettings {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface EngagementItem {
  title: string;
  description: string;
}

export interface EngagementsSettings {
  eyebrow: string;
  title: string;
  items: EngagementItem[];
}

export interface CtaSettings {
  title: string;
  body: string;
}

export interface SeoHomeSettings {
  title: string;
  description: string;
}

const DEFAULT_HERO_IMAGE: SiteImage = {
  storage_path: null,
  external_url: "/demo-media/hedi-3/facade-hero.jpg",
  alt: "",
};

const DEFAULT_STORY_IMAGE: SiteImage = {
  storage_path: null,
  external_url: "/demo-media/hedi-3/lobby.jpg",
  alt: "Hall d'entrée d'une résidence PRIBA",
};

const DEFAULT_HERO: HeroSettings = {
  eyebrow: "Depuis 1989",
  title_line_1: "Votre résidence",
  title_line_2: "d'exception en Tunisie",
  subtitle:
    "PRIBA vous accompagne dans l'acquisition de votre demeure de rêve.",
  cta_primary: "Découvrir nos projets",
  cta_secondary: "Nous contacter",
  image: DEFAULT_HERO_IMAGE,
};

const DEFAULT_COMPANY_STORY: CompanyStorySettings = {
  eyebrow: "Depuis 1989",
  title: "Notre histoire",
  body: "Entreprise familiale fondée depuis 1989, PRIBA conçoit des résidences haut standing en Tunisie.",
  image: DEFAULT_STORY_IMAGE,
};

const DEFAULT_STATS: StatItem[] = [];

const DEFAULT_CONTACT: ContactSettings = {
  phone: "",
  email: "priba.tn@gmail.com",
  address: "Tunis, Tunisie",
};

const DEFAULT_FEATURED_PROJECTS: FeaturedProjectsSettings = {
  eyebrow: "Nos réalisations",
  title: "Résidences en cours de commercialisation",
  subtitle:
    "Découvrez nos résidences haut standing, du studio au grand appartement familial.",
};

const DEFAULT_ENGAGEMENTS: EngagementsSettings = {
  eyebrow: "Nos engagements",
  title: "Un savoir-faire au service de votre projet de vie",
  items: [
    {
      title: "30 ans d'expérience",
      description:
        "Depuis 1989, PRIBA sélectionne les meilleurs emplacements et les meilleurs matériaux pour chaque résidence.",
    },
    {
      title: "Qualité maîtrisée",
      description:
        "Suivi rigoureux de chantier, finitions haut de gamme et respect des délais annoncés.",
    },
    {
      title: "Accompagnement personnalisé",
      description:
        "Un interlocuteur dédié du premier contact à la remise des clés, pour un parcours d'achat serein.",
    },
  ],
};

const DEFAULT_CTA: CtaSettings = {
  title: "Prêt à trouver votre résidence d'exception ?",
  body: "Nos conseillers vous accompagnent pour choisir l'appartement, la place de parking ou le cellier qui correspond à votre projet de vie.",
};

const DEFAULT_SEO_HOME: SeoHomeSettings = {
  title: "PRIBA — Promoteur immobilier en Tunisie depuis 1989",
  description:
    "PRIBA conçoit et livre des résidences haut standing en Tunisie depuis 1989 : appartements, places de parking et celliers, du plan à la remise des clés.",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function mergeSiteImage(defaults: SiteImage, value: unknown): SiteImage {
  const partial = asRecord(value);
  if (!partial) return { ...defaults };
  return { ...defaults, ...partial } as SiteImage;
}

export function getHeroSettings(
  settings: Record<string, unknown>,
): HeroSettings {
  const partial = asRecord(settings.hero) ?? {};
  return {
    ...DEFAULT_HERO,
    ...partial,
    image: mergeSiteImage(DEFAULT_HERO.image, partial.image),
  } as HeroSettings;
}

export function getCompanyStorySettings(
  settings: Record<string, unknown>,
): CompanyStorySettings {
  const partial = asRecord(settings.company_story) ?? {};
  return {
    ...DEFAULT_COMPANY_STORY,
    ...partial,
    image: mergeSiteImage(DEFAULT_COMPANY_STORY.image, partial.image),
  } as CompanyStorySettings;
}

export function getStatsSettings(
  settings: Record<string, unknown>,
): StatItem[] {
  const value = settings.stats;
  return Array.isArray(value) ? (value as StatItem[]) : DEFAULT_STATS;
}

export function getContactSettings(
  settings: Record<string, unknown>,
): ContactSettings {
  return {
    ...DEFAULT_CONTACT,
    ...(settings.contact as Partial<ContactSettings>),
  };
}

export function getFeaturedProjectsSettings(
  settings: Record<string, unknown>,
): FeaturedProjectsSettings {
  const partial = asRecord(settings.featured_projects) ?? {};
  return { ...DEFAULT_FEATURED_PROJECTS, ...partial } as FeaturedProjectsSettings;
}

export function getEngagementsSettings(
  settings: Record<string, unknown>,
): EngagementsSettings {
  const partial = asRecord(settings.engagements) ?? {};
  const items = Array.isArray(partial.items)
    ? (partial.items as EngagementItem[])
    : DEFAULT_ENGAGEMENTS.items;
  return {
    ...DEFAULT_ENGAGEMENTS,
    ...partial,
    items,
  };
}

export function getCtaSettings(settings: Record<string, unknown>): CtaSettings {
  const partial = asRecord(settings.cta) ?? {};
  return { ...DEFAULT_CTA, ...partial } as CtaSettings;
}

export function getSeoHomeSettings(
  settings: Record<string, unknown>,
): SeoHomeSettings {
  const partial = asRecord(settings.seo_home) ?? {};
  return { ...DEFAULT_SEO_HOME, ...partial } as SeoHomeSettings;
}
