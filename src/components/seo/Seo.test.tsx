import { describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { FALLBACK_ATTRIBUTE, Seo } from "@/components/seo/Seo";
import { buildPageTitle, truncateForSerp } from "@/lib/seo/serpText";
import { SITE_URL } from "@/lib/seo/siteConfig";

// React 19 retire lui-même les balises qu'il a remontées dans le <head> au
// démontage : le nettoyage automatique de Testing Library suffit à isoler les
// tests, et y toucher à la main ferait échouer le démontage de React.
function renderSeo(props: Parameters<typeof Seo>[0]) {
  return render(<Seo {...props} />);
}

describe("truncateForSerp", () => {
  it("laisse intact un texte plus court que la limite", () => {
    expect(truncateForSerp("Résidence Hedi 2", 60)).toBe("Résidence Hedi 2");
  });

  it("coupe sur un mot entier et ajoute une ellipse", () => {
    const result = truncateForSerp("a".repeat(20) + " mot suivant beaucoup", 30);

    expect(result.length).toBeLessThanOrEqual(30);
    expect(result.endsWith("…")).toBe(true);
    expect(result).not.toContain("suivant");
  });

  it("normalise les espaces multiples", () => {
    expect(truncateForSerp("PRIBA   \n  Tunisie", 60)).toBe("PRIBA Tunisie");
  });
});

describe("buildPageTitle", () => {
  it("n'ajoute pas le suffixe de marque sur l'accueil", () => {
    expect(buildPageTitle("PRIBA — Promoteur immobilier", true)).toBe(
      "PRIBA — Promoteur immobilier",
    );
  });

  it("suffixe la marque sur les autres pages", () => {
    expect(buildPageTitle("Contact", false)).toBe("Contact | PRIBA");
  });
});

describe("<Seo />", () => {
  it("publie titre, description, canonical et carte sociale", async () => {
    renderSeo({
      title: "Nos projets",
      description: "Toutes les résidences PRIBA en Tunisie.",
      path: "/projets",
    });

    await waitFor(() => {
      expect(document.title).toBe("Nos projets | PRIBA");
    });

    expect(
      document.head
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href"),
    ).toBe(`${SITE_URL}/projets`);
    expect(
      document.head
        .querySelector('meta[property="og:url"]')
        ?.getAttribute("content"),
    ).toBe(`${SITE_URL}/projets`);
    expect(
      document.head
        .querySelector('meta[name="twitter:card"]')
        ?.getAttribute("content"),
    ).toBe("summary_large_image");
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content"),
    ).toContain("index, follow");
  });

  it("ne pose pas de canonical sur une page noindex", async () => {
    renderSeo({
      title: "Page introuvable",
      description: "Cette page n'existe pas.",
      path: "/404",
      noindex: true,
    });

    await waitFor(() => {
      expect(
        document.head.querySelector('meta[name="robots"]')?.getAttribute("content"),
      ).toBe("noindex, follow");
    });

    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it("n'annonce des dimensions d'image que pour la carte par défaut", async () => {
    renderSeo({
      title: "Résidence Hedi 2",
      description: "Une résidence familiale.",
      path: "/projets/hedi-2",
      image: "https://cdn.example.com/cover.jpg",
    });

    await waitFor(() => {
      expect(
        document.head
          .querySelector('meta[property="og:image"]')
          ?.getAttribute("content"),
      ).toBe("https://cdn.example.com/cover.jpg");
    });

    expect(document.head.querySelector('meta[property="og:image:width"]')).toBeNull();
  });

  it("injecte le JSON-LD fourni dans le document", () => {
    const jsonLd = JSON.stringify({ "@context": "https://schema.org" });
    const { container } = renderSeo({
      title: "Accueil",
      description: "PRIBA.",
      path: "/",
      jsonLd,
    });

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script?.innerHTML).toBe(jsonLd);
  });

  it("n'ajoute aucun script quand la page ne fournit pas de données structurées", () => {
    const { container } = renderSeo({
      title: "Accueil",
      description: "PRIBA.",
      path: "/",
    });

    expect(container.querySelector("script")).toBeNull();
  });

  it("retire les balises de repli de index.html une fois monté", async () => {
    const fallback = document.createElement("link");
    fallback.setAttribute(FALLBACK_ATTRIBUTE, "");
    fallback.setAttribute("rel", "canonical");
    fallback.setAttribute("href", "https://exemple.invalid/");
    document.head.append(fallback);

    renderSeo({
      title: "Nos projets",
      description: "Toutes les résidences PRIBA.",
      path: "/projets",
    });

    await waitFor(() => {
      expect(document.head.querySelector(`[${FALLBACK_ATTRIBUTE}]`)).toBeNull();
    });

    const canonicals = document.head.querySelectorAll('link[rel="canonical"]');
    expect(canonicals).toHaveLength(1);
    expect(canonicals[0].getAttribute("href")).toBe(`${SITE_URL}/projets`);
  });
});
