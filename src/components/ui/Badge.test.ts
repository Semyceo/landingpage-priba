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

  it("recognizes sold units", () => {
    expect(normalizeStatus("Vendu")).toBe("vendu");
  });

  it("falls back to neutral for null, undefined or unknown values", () => {
    expect(normalizeStatus(null)).toBe("neutral");
    expect(normalizeStatus(undefined)).toBe("neutral");
    expect(normalizeStatus("en_cours")).toBe("neutral");
  });
});
