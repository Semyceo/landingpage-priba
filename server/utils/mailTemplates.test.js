import { describe, expect, it } from "vitest";
import { quoteRequestEmail } from "./mailTemplates.js";

const request = {
  fullName: "Amine Ben Ayed",
  email: "amine@example.com",
  phone: "29 214 560",
  message: "Je souhaite visiter la résidence.",
  residenceLabel: "Résidence HEDI 3",
  bloc: "B",
  bienLabel: "Appartement A1 — S+2",
};

describe("quoteRequestEmail", () => {
  it("targets the recipient and sets a reply-to of the requester", () => {
    const mail = quoteRequestEmail("contact@priba.tn", request);
    expect(mail.to).toBe("contact@priba.tn");
    expect(mail.replyTo).toBe("amine@example.com");
    expect(mail.subject).toContain("Amine Ben Ayed");
  });

  it("includes all provided fields in the HTML body", () => {
    const mail = quoteRequestEmail("contact@priba.tn", request);
    expect(mail.html).toContain("Amine Ben Ayed");
    expect(mail.html).toContain("Résidence HEDI 3");
    expect(mail.html).toContain("Appartement A1 — S+2");

    const labels = [
      "Nom complet",
      "E-mail",
      "Téléphone",
      "Résidence souhaitée",
      "Bloc",
      "Bien souhaité",
      "Message",
    ];
    for (const label of labels) {
      expect(mail.html).toMatch(
        new RegExp(
          `<td valign="top" align="left" width="180"[^>]*>${label}</td>`,
        ),
      );
    }
    expect(mail.html).toContain("Je souhaite visiter la résidence.");
  });

  it("turns message line breaks into <br> for Gmail", () => {
    const mail = quoteRequestEmail("contact@priba.tn", {
      ...request,
      message: "ligne 1\nligne 2",
    });
    expect(mail.html).toContain("ligne 1<br>ligne 2");
  });

  it("escapes HTML special characters to prevent markup injection", () => {
    const mail = quoteRequestEmail("contact@priba.tn", {
      ...request,
      fullName: "<script>alert(1)</script>",
    });
    expect(mail.html).not.toContain("<script>alert(1)</script>");
    expect(mail.html).toContain("&lt;script&gt;");
  });
});
