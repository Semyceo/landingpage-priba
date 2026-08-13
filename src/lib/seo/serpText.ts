import { SITE } from "@/lib/seo/siteConfig";

/**
 * Longueurs cibles côté SERP : au-delà, Google réécrit le titre ou tronque la
 * description. On coupe proprement sur un mot plutôt que de laisser faire.
 */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

export function truncateForSerp(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function buildPageTitle(title: string, isHome: boolean): string {
  const full = isHome ? title : `${title} | ${SITE.name}`;
  return truncateForSerp(full, TITLE_MAX);
}
