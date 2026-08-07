import { describe, expect, it } from "vitest";
import { buildWhatsAppMessage, buildWhatsAppUrl, PRIBA_WHATSAPP_NUMBER } from "./buildWhatsAppMessage";
import type { ContactFormValues } from "./contactFormValidation";

const baseValues: ContactFormValues = {
  fullName: "Amine Ben Ayed",
  email: "amine@example.com",
  phone: "",
  message: "Je souhaite une visite.",
  residenceSlug: "",
  residenceLabel: "",
  bloc: "",
  bienLabel: "",
};

describe("buildWhatsAppMessage", () => {
  it("includes the required fields", () => {
    const message = buildWhatsAppMessage(baseValues);
    expect(message).toContain("Amine Ben Ayed");
    expect(message).toContain("amine@example.com");
    expect(message).toContain("Je souhaite une visite.");
  });

  it("includes residence/bloc/bien only when provided", () => {
    const withDetails = buildWhatsAppMessage({
      ...baseValues,
      residenceLabel: "Résidence HEDI 3",
      bloc: "B",
      bienLabel: "Appartement A1 — S+2",
    });
    expect(withDetails).toContain("Résidence HEDI 3");
    expect(withDetails).toContain("Bloc : B");
    expect(withDetails).toContain("Appartement A1 — S+2");

    expect(buildWhatsAppMessage(baseValues)).not.toContain("Résidence :");
  });
});

describe("buildWhatsAppUrl", () => {
  it("targets the PRIBA WhatsApp number and URL-encodes the message", () => {
    const url = buildWhatsAppUrl(baseValues);
    expect(url.startsWith(`https://wa.me/${PRIBA_WHATSAPP_NUMBER}?text=`)).toBe(true);
    expect(url).not.toContain(" ");
  });
});
