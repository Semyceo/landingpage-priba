import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES_TO_AUDIT = ["/", "/projets", "/contact", "/login"];

for (const path of PAGES_TO_AUDIT) {
  test(`aucune violation d'accessibilité critique/sérieuse sur ${path}`, async ({ page }) => {
    await page.goto(path);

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
