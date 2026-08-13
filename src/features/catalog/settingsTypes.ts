export interface HeroSettings {
  eyebrow: string;
  title_line_1: string;
  title_line_2: string;
  subtitle: string;
}

export interface CompanyStorySettings {
  title: string;
  body: string;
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

const DEFAULT_HERO: HeroSettings = {
  eyebrow: "Depuis 1989",
  title_line_1: "Votre résidence",
  title_line_2: "d'exception en Tunisie",
  subtitle:
    "PRIBA vous accompagne dans l'acquisition de votre demeure de rêve.",
};

const DEFAULT_COMPANY_STORY: CompanyStorySettings = {
  title: "Notre histoire",
  body: "Entreprise familiale fondée depuis 1989, PRIBA conçoit des résidences haut standing en Tunisie.",
};

const DEFAULT_STATS: StatItem[] = [];

const DEFAULT_CONTACT: ContactSettings = {
  phone: "",
  email: "priba.tn@gmail.com",
  address: "Tunis, Tunisie",
};

export function getHeroSettings(
  settings: Record<string, unknown>,
): HeroSettings {
  return { ...DEFAULT_HERO, ...(settings.hero as Partial<HeroSettings>) };
}

export function getCompanyStorySettings(
  settings: Record<string, unknown>,
): CompanyStorySettings {
  return {
    ...DEFAULT_COMPANY_STORY,
    ...(settings.company_story as Partial<CompanyStorySettings>),
  };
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
