import { expect, test } from "@playwright/test";

test.describe("Formulaire de contact (démo)", () => {
  test("affiche des erreurs de validation sur un formulaire vide", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Envoyer ma demande" }).click();

    await expect(page.getByText("Merci d'indiquer votre nom complet.")).toBeVisible();
    await expect(page.getByText("Merci d'indiquer votre adresse e-mail.")).toBeVisible();
  });

  test("confirme l'envoi sans déclencher de véritable e-mail", async ({ page }) => {
    await page.goto("/contact");

    await page.getByLabel("Nom complet").fill("Amine Ben Ayed");
    await page.getByLabel("E-mail").fill("amine@example.com");
    await page
      .getByLabel("Votre message")
      .fill("Je souhaite visiter la résidence ce week-end, merci.");

    await page.getByRole("button", { name: "Envoyer ma demande" }).click();

    await expect(page.getByText("Merci pour votre message")).toBeVisible();
  });
});
