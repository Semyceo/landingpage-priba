import { describe, expect, it } from "vitest";
import { normalizeStatus } from "./Badge";

describe("normalizeStatus", () => {
  it("recognizes available units regardless of case or accents", () => {
    expect(normalizeStatus("Disponible")).toBe("disponible");
    expect(normalizeStatus("DISPONIBLE")).toBe("disponible");
  });

  it("recognizes reserved units", () => {
    expect(normalizeStatus("réservé")).toBe("reserve");
  });

  it("maps the exact CRM statut values used in appartements.statut", () => {
    expect(normalizeStatus("disponible")).toBe("disponible");
    expect(normalizeStatus("reserve")).toBe("reserve");
    expect(normalizeStatus("vendu")).toBe("vendu");
  });

  it("recognizes sold units", () => {
    expect(normalizeStatus("Vendu")).toBe("vendu");
  });

  it("falls back to neutral for null, undefined or unknown values", () => {
    expect(normalizeStatus(null)).toBe("neutral");
    expect(normalizeStatus(undefined)).toBe("neutral");
    expect(normalizeStatus("en_cours")).toBe("neutral");
  });
});
