import { expect, test } from "@playwright/test";

test.describe("Navigation publique", () => {
  test("l'accueil affiche le hero et l'en-tête du site", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("le lien secret /login n'apparaît dans aucun menu public", async ({ page }) => {
    await page.goto("/");
    const loginLinks = page.locator('a[href="/login"]');
    await expect(loginLinks).toHaveCount(0);
  });

  test("le catalogue liste les projets et mène à une fiche projet", async ({ page }) => {
    await page.goto("/projets");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const firstProjectLink = page.locator('a[href^="/projets/"]').first();
    const count = await firstProjectLink.count();

    if (count > 0) {
      await firstProjectLink.click();
      await expect(page).toHaveURL(/\/projets\/.+/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("la page contact affiche le formulaire de demande", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByLabel("Nom complet")).toBeVisible();
    await expect(page.getByLabel("E-mail")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Envoyer par e-mail" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Envoyer sur WhatsApp" }),
    ).toBeVisible();
  });

  test("une route inconnue affiche la page 404", async ({ page }) => {
    await page.goto("/une-route-qui-nexiste-pas");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByRole("link", { name: /accueil/i })).toBeVisible();
  });
});
