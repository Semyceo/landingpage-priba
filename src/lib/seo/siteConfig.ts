import { PRIBA_WHATSAPP_NUMBER } from "@/features/catalog/buildWhatsAppMessage";

/**
 * Domaine canonique du site vitrine. Toutes les URL absolues du SEO (canonical,
 * Open Graph, JSON-LD, sitemap) en dépendent : une valeur erronée fait pointer
 * les balises canoniques vers un domaine qui n'existe pas, ce que Google traite
 * comme un signal fort. Il est donc pilotable par `VITE_SITE_URL` (voir
 * .env.example) et doit être défini sur l'environnement de production.
 */
const FALLBACK_SITE_URL = "https://priba.tn";

function normalizeOrigin(value: string | undefined): string {
  if (!value) return FALLBACK_SITE_URL;
  const trimmed = value.trim().replace(/\/+$/, "");
  return /^https?:\/\//.test(trimmed) ? trimmed : FALLBACK_SITE_URL;
}

export const SITE_URL = normalizeOrigin(import.meta.env.VITE_SITE_URL);

/** Transforme un chemin interne ("/projets") en URL absolue, sans double slash. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const SITE = {
  name: "PRIBA",
  legalName: "PRIBA — Promotion Immobilière Ben Ayed",
  shortDescription:
    "Promoteur immobilier en Tunisie depuis 1989 : résidences haut standing, appartements, parkings et celliers, du plan à la remise des clés.",
  locale: "fr_TN",
  lang: "fr",
  foundingYear: "1989",
  logo: "/logo-priba.png",
  ogImage: "/og-image.png",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  whatsapp: PRIBA_WHATSAPP_NUMBER,
  /** Profils officiels — alimente `sameAs`, qui consolide l'entité PRIBA. */
  sameAs: [
    "https://www.facebook.com/PRIBA.Promoteur.Immobilier/",
    "https://www.instagram.com/benayedpriba",
    `https://wa.me/${PRIBA_WHATSAPP_NUMBER}`,
  ],
} as const;

/**
 * Identifiants stables des nœuds JSON-LD : ils permettent de référencer une
 * seule et même entité PRIBA depuis toutes les pages (`@id`) au lieu d'en
 * redéclarer une copie à chaque fois.
 */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
