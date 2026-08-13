import { expect, test, type Page } from "@playwright/test";

/**
 * Le site est une SPA servie en statique : le HTML initial ne contient que les
 * métadonnées de repli. Ces tests vérifient l'état vu par un robot qui exécute
 * JavaScript (Googlebot, Bingbot), c'est-à-dire après hydratation.
 */
async function headContent(page: Page, selector: string) {
  return page.locator(selector).first().getAttribute("content");
}

test.describe("Métadonnées SEO", () => {
  test("l'accueil expose titre, description, canonical et carte sociale", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/PRIBA/);
    expect(await headContent(page, 'meta[name="description"]')).toContain("1989");
    expect(await headContent(page, 'meta[name="robots"]')).toContain("index");

    const canonical = await page
      .locator('link[rel="canonical"]')
      .first()
      .getAttribute("href");
    expect(canonical).toMatch(/^https?:\/\/[^/]+\/$/);

    expect(await headContent(page, 'meta[property="og:image"]')).toMatch(
      /og-image\.png$/,
    );
    expect(await headContent(page, 'meta[name="twitter:card"]')).toBe(
      "summary_large_image",
    );
  });

  test("une seule balise canonical et une seule description sont publiées", async ({
    page,
  }) => {
    await page.goto("/projets");

    // Le repli de index.html porte data-rh : Helmet doit le remplacer, pas s'y
    // ajouter, sous peine d'envoyer deux signaux canoniques contradictoires.
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  });

  test("titre et canonical suivent la navigation entre les pages", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(
      "PRIBA — Promoteur immobilier en Tunisie depuis 1989",
    );

    await page.getByRole("link", { name: "Nos projets" }).first().click();

    await expect(page).toHaveURL(/\/projets$/);
    await expect(page).toHaveTitle(/^Nos projets/);
    await expect(page.locator("title")).toHaveCount(1);
    await expect
      .poll(async () =>
        page.locator('link[rel="canonical"]').first().getAttribute("href"),
      )
      .toMatch(/\/projets$/);
  });

  test("les données structurées décrivent l'organisation PRIBA", async ({ page }) => {
    await page.goto("/");

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(blocks.length).toBeGreaterThan(0);

    const types = blocks
      .map((raw) => JSON.parse(raw))
      .flatMap((doc) => doc["@graph"] ?? [doc])
      .flatMap((node) => node["@type"]);

    expect(types).toContain("Organization");
    expect(types).toContain("WebSite");
  });

  test("le fil d'Ariane est publié sur une page interne", async ({ page }) => {
    await page.goto("/projets");

    const breadcrumb = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    )
      .map((raw) => JSON.parse(raw))
      .flatMap((doc) => doc["@graph"] ?? [doc])
      .find((node) => node["@type"] === "BreadcrumbList");

    expect(breadcrumb).toBeDefined();
    expect(breadcrumb.itemListElement[0]).toMatchObject({ position: 1, name: "Accueil" });
  });

  test("une URL inconnue est marquée noindex et sans canonical", async ({ page }) => {
    await page.goto("/une-page-qui-n-existe-pas");

    await expect
      .poll(async () => headContent(page, 'meta[name="robots"]'))
      .toBe("noindex, follow");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test("robots.txt et sitemap.xml sont servis et cohérents", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    const robotsBody = await robots.text();
    expect(robotsBody).toContain("Sitemap:");
    expect(robotsBody).toContain("Disallow: /admin");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const sitemapBody = await sitemap.text();
    expect(sitemapBody).toContain("<urlset");
    expect(sitemapBody).toContain("/projets");
  });

  test("le manifeste et les icônes de marque sont disponibles", async ({ request }) => {
    for (const asset of [
      "/site.webmanifest",
      "/favicon.svg",
      "/favicon.ico",
      "/apple-touch-icon.png",
      "/logo-priba.svg",
      "/logo-priba-inverse.svg",
      "/og-image.png",
    ]) {
      const response = await request.get(asset);
      expect(response.ok(), `${asset} doit être servi`).toBe(true);
    }
  });
});
