import { describe, expect, it } from "vitest";
import {
  buildBreadcrumbList,
  buildContactPage,
  buildGraph,
  buildOrganization,
  buildProjectListItems,
  buildResidence,
  toAvailability,
  toPostalAddress,
} from "@/lib/seo/structuredData";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo/siteConfig";
import type { PribaSiteCatalogImmeubleRow } from "@/types/database";
import { DEFAULT_FILTERS_CONFIG } from "@/types/database";

function makeProject(
  overrides: Partial<PribaSiteCatalogImmeubleRow> = {},
): PribaSiteCatalogImmeubleRow {
  return {
    immeuble_id: "imm-1",
    project_id: "proj-1",
    slug: "residence-hedi-2",
    nom_projet: "Résidence Hedi 2",
    adresse: "Rue du Lac, Ennasr 2, Ariana",
    statut: "En cours",
    nombre_blocs: 2,
    nombre_etages: 5,
    nombre_sous_sol: 1,
    surface_batis: 2400,
    date_debut: "2024-01-01",
    date_fin_prevue: "2026-06-30",
    headline: "Une résidence familiale au cœur d'Ennasr",
    description: "Appartements S+2 et S+3 avec parkings et celliers.",
    highlights: ["Ascenseur", "Parking sous-sol"],
    display_order: 1,
    filters_config: DEFAULT_FILTERS_CONFIG,
    cover_image_url: "https://cdn.example.com/hedi-2.jpg",
    cover_image_alt: "Façade de la résidence Hedi 2",
    ...overrides,
  };
}

describe("toPostalAddress", () => {
  it("isole la dernière partie comme localité", () => {
    expect(toPostalAddress("Rue du Lac, Ennasr 2, Ariana")).toEqual({
      "@type": "PostalAddress",
      streetAddress: "Rue du Lac, Ennasr 2",
      addressLocality: "Ariana",
      addressCountry: "TN",
    });
  });

  it("traite une adresse sans virgule comme une localité", () => {
    expect(toPostalAddress("Tunis")).toEqual({
      "@type": "PostalAddress",
      addressLocality: "Tunis",
      addressCountry: "TN",
    });
  });

  it("ne produit rien pour une adresse absente ou vide", () => {
    expect(toPostalAddress(undefined)).toBeUndefined();
    expect(toPostalAddress("   ")).toBeUndefined();
  });
});

describe("buildOrganization", () => {
  it("omet les coordonnées non renseignées plutôt que de publier du vide", () => {
    const node = buildOrganization({ email: "contact@priba.tn", phone: "" });

    expect(node.email).toBe("contact@priba.tn");
    expect(node).not.toHaveProperty("telephone");
    expect(node).not.toHaveProperty("address");
  });

  it("expose un @id stable et des URL absolues", () => {
    const node = buildOrganization({ address: "Tunis" });

    expect(node["@id"]).toBe(ORGANIZATION_ID);
    expect(node.url).toBe(SITE_URL);
    expect(String((node.logo as Record<string, string>).url)).toMatch(/^https?:\/\//);
    expect(node.sameAs).toContain("https://www.instagram.com/benayedpriba");
  });
});

describe("buildBreadcrumbList", () => {
  it("numérote les positions à partir de 1 et absolutise les URL", () => {
    const node = buildBreadcrumbList([
      { name: "Accueil", path: "/" },
      { name: "Nos projets", path: "/projets" },
    ]);

    expect(node.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Nos projets",
        item: `${SITE_URL}/projets`,
      },
    ]);
  });
});

describe("buildProjectListItems", () => {
  it("liste les projets dans l'ordre reçu", () => {
    const node = buildProjectListItems([
      makeProject({ slug: "a", nom_projet: "A" }),
      makeProject({ slug: "b", nom_projet: "B" }),
    ]);

    expect(node.numberOfItems).toBe(2);
    expect(node.itemListElement).toMatchObject([
      { position: 1, url: `${SITE_URL}/projets/a` },
      { position: 2, url: `${SITE_URL}/projets/b` },
    ]);
  });
});

describe("toAvailability", () => {
  it("traduit les statuts métier en valeurs schema.org", () => {
    expect(toAvailability("En cours de construction")).toBe(
      "https://schema.org/PreOrder",
    );
    expect(toAvailability("Livré")).toBe("https://schema.org/SoldOut");
    expect(toAvailability("Vendu")).toBe("https://schema.org/SoldOut");
    expect(toAvailability(null)).toBe("https://schema.org/InStock");
  });
});

describe("buildResidence", () => {
  it("décrit la résidence et la rattache à l'organisation", () => {
    const node = buildResidence(makeProject(), { numberOfUnits: 12 });

    expect(node["@type"]).toBe("ApartmentComplex");
    expect(node["@id"]).toBe(`${SITE_URL}/projets/residence-hedi-2#residence`);
    expect(node.numberOfAvailableAccommodationUnits).toBe(12);
    expect(node.provider).toEqual({ "@id": ORGANIZATION_ID });
    expect(node.floorSize).toEqual({
      "@type": "QuantitativeValue",
      value: 2400,
      unitCode: "MTK",
    });
    expect(node.amenityFeature).toHaveLength(2);
  });

  it("retombe sur l'image de partage quand le projet n'a pas de couverture", () => {
    const node = buildResidence(makeProject({ cover_image_url: null }));

    expect(node.image).toBe(`${SITE_URL}/og-image.png`);
  });

  it("omet les mesures absentes", () => {
    const node = buildResidence(
      makeProject({ surface_batis: null, nombre_etages: null, highlights: [] }),
    );

    expect(node).not.toHaveProperty("floorSize");
    expect(node).not.toHaveProperty("numberOfFloors");
    expect(node).not.toHaveProperty("amenityFeature");
  });
});

describe("buildContactPage", () => {
  it("publie un point de contact commercial", () => {
    const node = buildContactPage({ email: "contact@priba.tn", phone: "+216 29 21 45 60" });
    const mainEntity = node.mainEntity as Record<string, unknown>;

    expect(mainEntity.contactType).toBe("sales");
    expect(mainEntity.telephone).toBe("+216 29 21 45 60");
  });
});

describe("buildGraph", () => {
  it("assemble un @graph unique en ignorant les nœuds absents", () => {
    const graph = JSON.parse(
      buildGraph([buildOrganization(), undefined, buildWebSiteStub()]),
    );

    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(2);
  });

  it("produit un JSON valide, insérable dans une balise script", () => {
    const serialized = buildGraph([
      buildResidence(
        makeProject({ description: "Fin de bloc </script><img src=x>" }),
      ),
    ]);

    expect(() => JSON.parse(serialized)).not.toThrow();
    expect(serialized).not.toContain("</script");
    expect(JSON.parse(serialized)["@graph"][0].description).toContain("</script>");
  });
});

function buildWebSiteStub() {
  return { "@type": "WebSite", url: SITE_URL };
}
