import { describe, expect, it } from "vitest";
import {
  getCtaSettings,
  getCompanyStorySettings,
  getEngagementsSettings,
  getFeaturedProjectsSettings,
  getHeroSettings,
  getSeoHomeSettings,
} from "./settingsTypes";

describe("getHeroSettings", () => {
  it("falls back to the demo hero photo when CMS has no image", () => {
    const hero = getHeroSettings({});

    expect(hero.image.external_url).toBe("/demo-media/hedi-3/facade-hero.jpg");
    expect(hero.image.storage_path).toBeNull();
    expect(hero.cta_primary).toBe("Découvrir nos projets");
    expect(hero.cta_secondary).toBe("Nous contacter");
  });

  it("keeps the default demo image when CMS hero omits the image object", () => {
    const hero = getHeroSettings({
      hero: {
        title_line_1: "Titre personnalisé",
      },
    });

    expect(hero.title_line_1).toBe("Titre personnalisé");
    expect(hero.image.external_url).toBe("/demo-media/hedi-3/facade-hero.jpg");
    expect(hero.cta_primary).toBe("Découvrir nos projets");
  });

  it("merges a partial image without wiping the default alt and fallback URL", () => {
    const hero = getHeroSettings({
      hero: {
        image: {
          storage_path: "homepage/uuid-facade.jpg",
        },
      },
    });

    expect(hero.image.storage_path).toBe("homepage/uuid-facade.jpg");
    expect(hero.image.external_url).toBe("/demo-media/hedi-3/facade-hero.jpg");
    expect(typeof hero.image.alt).toBe("string");
  });
});

describe("getCompanyStorySettings", () => {
  it("falls back to the demo lobby photo and hardcoded eyebrow", () => {
    const story = getCompanyStorySettings({});

    expect(story.eyebrow).toBe("Depuis 1989");
    expect(story.image.external_url).toBe("/demo-media/hedi-3/lobby.jpg");
    expect(story.image.alt).toBe("Hall d'entrée d'une résidence PRIBA");
  });

  it("merges a uploaded storage_path without dropping the default alt", () => {
    const story = getCompanyStorySettings({
      company_story: {
        image: { storage_path: "homepage/uuid-lobby.jpg", external_url: null },
      },
    });

    expect(story.image.storage_path).toBe("homepage/uuid-lobby.jpg");
    expect(story.image.external_url).toBeNull();
    expect(story.image.alt).toBe("Hall d'entrée d'une résidence PRIBA");
  });
});

describe("getFeaturedProjectsSettings", () => {
  it("returns the current homepage copy as defaults", () => {
    const featured = getFeaturedProjectsSettings({});

    expect(featured.eyebrow).toBe("Nos réalisations");
    expect(featured.title).toBe("Résidences en cours de commercialisation");
    expect(featured.subtitle).toMatch(/studio/);
  });
});

describe("getEngagementsSettings", () => {
  it("returns three default engagement cards", () => {
    const engagements = getEngagementsSettings({});

    expect(engagements.items).toHaveLength(3);
    expect(engagements.items[0]?.title).toBe("30 ans d'expérience");
    expect(engagements.eyebrow).toBe("Nos engagements");
  });

  it("replaces items when CMS provides a full list", () => {
    const engagements = getEngagementsSettings({
      engagements: {
        title: "Nos valeurs",
        items: [{ title: "A", description: "B" }],
      },
    });

    expect(engagements.title).toBe("Nos valeurs");
    expect(engagements.items).toEqual([{ title: "A", description: "B" }]);
    expect(engagements.eyebrow).toBe("Nos engagements");
  });
});

describe("getCtaSettings", () => {
  it("returns the current closing banner copy", () => {
    const cta = getCtaSettings({});

    expect(cta.title).toMatch(/résidence d'exception/);
    expect(cta.body).toMatch(/conseillers/);
  });
});

describe("getSeoHomeSettings", () => {
  it("returns the current homepage SEO title and description", () => {
    const seo = getSeoHomeSettings({});

    expect(seo.title).toMatch(/PRIBA/);
    expect(seo.description).toMatch(/Tunisie/);
  });
});
