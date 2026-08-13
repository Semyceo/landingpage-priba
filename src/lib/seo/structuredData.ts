import {
  absoluteUrl,
  ORGANIZATION_ID,
  SITE,
  SITE_URL,
  WEBSITE_ID,
} from "@/lib/seo/siteConfig";
import type { ContactSettings } from "@/features/catalog/settingsTypes";
import type { PribaSiteCatalogImmeubleRow } from "@/types/database";

export type JsonLdNode = Record<string, unknown>;

/** Retire les clés vides pour ne jamais publier de propriété fantôme. */
function compact(node: JsonLdNode): JsonLdNode {
  return Object.fromEntries(
    Object.entries(node).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        !(Array.isArray(value) && value.length === 0),
    ),
  );
}

/**
 * Découpe une adresse libre « 12 rue X, Ennasr 2, Ariana » en PostalAddress.
 * Les données PRIBA n'ont qu'un champ texte : on isole la dernière partie comme
 * localité plutôt que de publier une adresse non structurée.
 */
export function toPostalAddress(address: string | undefined): JsonLdNode | undefined {
  const raw = address?.trim();
  if (!raw) return undefined;

  const parts = raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return undefined;

  const locality = parts.length > 1 ? parts[parts.length - 1] : undefined;
  const street = parts.length > 1 ? parts.slice(0, -1).join(", ") : parts[0];

  return compact({
    "@type": "PostalAddress",
    streetAddress: parts.length > 1 ? street : undefined,
    addressLocality: locality ?? street,
    addressCountry: "TN",
  });
}

/**
 * Entité principale : un promoteur immobilier est un `RealEstateAgent`, sous-type
 * de LocalBusiness, ce qui autorise address / telephone / geo.
 */
export function buildOrganization(contact?: Partial<ContactSettings>): JsonLdNode {
  return compact({
    "@type": ["Organization", "RealEstateAgent"],
    "@id": ORGANIZATION_ID,
    name: SITE.name,
    legalName: SITE.legalName,
    alternateName: "Promotion Immobilière Ben Ayed",
    url: SITE_URL,
    description: SITE.shortDescription,
    foundingDate: SITE.foundingYear,
    logo: compact({
      "@type": "ImageObject",
      url: absoluteUrl(SITE.logo),
      caption: SITE.legalName,
    }),
    image: absoluteUrl(SITE.ogImage),
    email: contact?.email,
    telephone: contact?.phone,
    address: toPostalAddress(contact?.address),
    areaServed: compact({ "@type": "Country", name: "Tunisie" }),
    knowsLanguage: ["fr", "ar"],
    sameAs: [...SITE.sameAs],
  });
}

export function buildWebSite(): JsonLdNode {
  return compact({
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE.legalName,
    inLanguage: "fr-TN",
    publisher: { "@id": ORGANIZATION_ID },
  });
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function buildBreadcrumbList(entries: BreadcrumbEntry[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: absoluteUrl(entry.path),
    })),
  };
}

export function buildProjectListItems(
  projects: PribaSiteCatalogImmeubleRow[],
): JsonLdNode {
  return {
    "@type": "ItemList",
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/projets/${project.slug}`),
      name: project.nom_projet,
    })),
  };
}

/** Traduit le statut ERP d'un projet en `availability` schema.org. */
export function toAvailability(statut: string | null): string {
  const value = (statut ?? "").toLowerCase();
  if (value.includes("livr") || value.includes("vendu")) {
    return "https://schema.org/SoldOut";
  }
  if (value.includes("cours") || value.includes("construction")) {
    return "https://schema.org/PreOrder";
  }
  return "https://schema.org/InStock";
}

/**
 * Une résidence en commercialisation = `ApartmentComplex` (sous-type de
 * Residence). On n'émet une `Offer` que si le projet expose réellement ses prix,
 * sinon on omettrait un `price` obligatoire.
 */
export function buildResidence(
  project: PribaSiteCatalogImmeubleRow,
  options: { numberOfUnits?: number } = {},
): JsonLdNode {
  const url = absoluteUrl(`/projets/${project.slug}`);

  return compact({
    "@type": "ApartmentComplex",
    "@id": `${url}#residence`,
    name: project.nom_projet,
    url,
    description: project.description || project.headline,
    image: project.cover_image_url ?? absoluteUrl(SITE.ogImage),
    address: toPostalAddress(project.adresse ?? undefined),
    numberOfAvailableAccommodationUnits: options.numberOfUnits,
    numberOfFloors: project.nombre_etages ?? undefined,
    floorSize:
      project.surface_batis !== null
        ? {
            "@type": "QuantitativeValue",
            value: project.surface_batis,
            unitCode: "MTK",
          }
        : undefined,
    provider: { "@id": ORGANIZATION_ID },
    amenityFeature: project.highlights.map((highlight) => ({
      "@type": "LocationFeatureSpecification",
      name: highlight,
      value: true,
    })),
  });
}

export function buildContactPage(contact?: Partial<ContactSettings>): JsonLdNode {
  return compact({
    "@type": "ContactPage",
    url: absoluteUrl("/contact"),
    name: "Contact PRIBA",
    inLanguage: "fr-TN",
    about: { "@id": ORGANIZATION_ID },
    mainEntity: compact({
      "@type": "ContactPoint",
      contactType: "sales",
      email: contact?.email,
      telephone: contact?.phone,
      availableLanguage: ["fr", "ar"],
      areaServed: "TN",
    }),
  });
}

/**
 * Assemble les nœuds en un seul `@graph` : un unique bloc JSON-LD par page,
 * ce que Google recommande pour éviter les entités dupliquées.
 *
 * Le résultat est destiné à être inséré tel quel dans une balise `<script>` :
 * les chevrons sont échappés pour qu'un texte venu de Supabase contenant
 * « </script> » ne puisse pas refermer la balise.
 */
export function buildGraph(nodes: (JsonLdNode | undefined)[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": nodes.filter((node): node is JsonLdNode => Boolean(node)),
  }).replace(/</g, "\\u003c");
}
