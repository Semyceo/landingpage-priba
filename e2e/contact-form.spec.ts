import { expect, test } from "@playwright/test";

test.describe("Formulaire de contact", () => {
  test("affiche des erreurs de validation sur un formulaire vide", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Envoyer par e-mail" }).click();

    await expect(page.getByText("Merci d'indiquer votre nom complet.")).toBeVisible();
    await expect(page.getByText("Merci d'indiquer votre adresse e-mail.")).toBeVisible();
  });

  test("confirme l'envoi par e-mail une fois le backend accepté", async ({ page }) => {
    await page.route("**/api/quote-request", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true }),
      }),
    );

    await page.goto("/contact");

    await page.getByLabel("Nom complet").fill("Amine Ben Ayed");
    await page.getByLabel("E-mail").fill("amine@example.com");
    await page
      .getByLabel("Votre message")
      .fill("Je souhaite visiter la résidence ce week-end, merci.");

    await page.getByRole("button", { name: "Envoyer par e-mail" }).click();

    await expect(page.getByText("Merci pour votre message")).toBeVisible();
  });

  test("le bouton WhatsApp ouvre une conversation vers le numéro PRIBA", async ({ page }) => {
    await page.goto("/contact");

    await page.getByLabel("Nom complet").fill("Amine Ben Ayed");
    await page.getByLabel("E-mail").fill("amine@example.com");
    await page
      .getByLabel("Votre message")
      .fill("Je souhaite visiter la résidence ce week-end, merci.");

    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      page.getByRole("button", { name: "Envoyer sur WhatsApp" }).click(),
    ]);

    await popup.waitForLoadState("domcontentloaded").catch(() => {});
    expect(popup.url().startsWith("https://wa.me/21629214560")).toBe(true);
  });
});
