import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PAGES_TO_AUDIT = ["/", "/projets", "/contact", "/login"];

/**
 * Les sections apparaissent en fondu : auditées en plein fondu, les couleurs
 * mesurées par axe sont des mélanges transitoires (texte ivoire à 40 %
 * d'opacité sur un fond rouge à moitié révélé) et le contraste est déclaré
 * insuffisant alors que l'état stable, lui, est conforme. On attend donc que
 * les animations d'entrée soient terminées avant de mesurer.
 */
async function waitForEntranceAnimations(page: Page) {
  await page.waitForLoadState("networkidle");
  // La séquence la plus longue (hero : 0,2 s de délai + 3 × 0,15 s de décalage
  // + 0,8 s de fondu) tient dans ce délai. On ne peut pas s'appuyer sur
  // document.getAnimations() : l'indicateur de défilement boucle sans fin.
  await page.waitForTimeout(2_500);
}

for (const path of PAGES_TO_AUDIT) {
  test(`aucune violation d'accessibilité critique/sérieuse sur ${path}`, async ({ page }) => {
    await page.goto(path);
    await waitForEntranceAnimations(page);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();

    const seriousViolations = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    expect(
      seriousViolations,
      seriousViolations
        .map((v) => `${v.id}: ${v.description}`)
        .join("\n"),
    ).toEqual([]);
  });
}
