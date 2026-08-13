import { expect, test } from "@playwright/test";

test.describe("Espace admin protégé", () => {
  test("l'accès direct à /admin redirige vers /login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("l'accès direct à /admin/accueil redirige vers /login", async ({ page }) => {
    await page.goto("/admin/accueil");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("la page /login affiche le formulaire de connexion PRIBA", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Espace PRIBA" })).toBeVisible();
    await expect(page.getByLabel("E-mail professionnel")).toBeVisible();
    await expect(page.getByLabel("Mot de passe")).toBeVisible();
  });

  test("des identifiants invalides affichent un message d'erreur", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel("E-mail professionnel").fill("inexistant@priba.tn");
    await page.getByLabel("Mot de passe").fill("mot-de-passe-invalide");
    await page.getByRole("button", { name: "Se connecter" }).click();

    await expect(page.getByRole("alert")).toBeVisible({ timeout: 15_000 });
  });
});
