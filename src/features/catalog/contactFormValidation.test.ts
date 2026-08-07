import { describe, expect, it } from "vitest";
import { validateContactForm } from "./contactFormValidation";

const validValues = {
  fullName: "Amine Ben Ayed",
  email: "amine@example.com",
  phone: "29 214 560",
  message: "Je souhaite visiter la résidence HEDI 3 ce week-end.",
  residenceSlug: "",
  residenceLabel: "",
  bloc: "",
  bienLabel: "",
};

describe("validateContactForm", () => {
  it("returns no errors for valid input", () => {
    expect(validateContactForm(validValues)).toEqual({});
  });

  it("requires a full name", () => {
    const errors = validateContactForm({ ...validValues, fullName: "  " });
    expect(errors.fullName).toBeDefined();
  });

  it("requires a valid email address", () => {
    expect(
      validateContactForm({ ...validValues, email: "" }).email,
    ).toBeDefined();
    expect(
      validateContactForm({ ...validValues, email: "not-an-email" }).email,
    ).toBeDefined();
  });

  it("requires a message with at least 10 characters", () => {
    expect(
      validateContactForm({ ...validValues, message: "" }).message,
    ).toBeDefined();
    expect(
      validateContactForm({ ...validValues, message: "trop" }).message,
    ).toBeDefined();
  });
});
