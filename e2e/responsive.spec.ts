import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-xs", width: 320, height: 700 },
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`Responsive @ ${viewport.name} (${viewport.width}px)`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("l'accueil ne provoque pas de débordement horizontal", async ({ page }) => {
      await page.goto("/");

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );

      expect(hasHorizontalOverflow).toBe(false);
    });

    test("la navigation reste utilisable", async ({ page }) => {
      await page.goto("/");

      if (viewport.width < 768) {
        const toggle = page.getByRole("button", { name: /ouvrir le menu/i });
        await expect(toggle).toBeVisible();
        await toggle.click();
        await expect(
          page.getByRole("navigation", { name: "Navigation mobile" }),
        ).toBeVisible();
      } else {
        await expect(
          page.getByRole("navigation", { name: "Navigation principale" }),
        ).toBeVisible();
      }
    });
  });
}
