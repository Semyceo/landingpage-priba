import { describe, expect, it } from "vitest";
import { cn, formatPrice, formatSurface, slugify } from "./utils";

describe("cn", () => {
  it("merges truthy class names and skips falsy ones", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });
});

describe("formatPrice", () => {
  it("formats a numeric price as Tunisian dinar currency", () => {
    expect(formatPrice(250000)).toContain("250");
  });

  it("returns a fallback label when the price is null or undefined", () => {
    expect(formatPrice(null)).toBe("Prix sur demande");
    expect(formatPrice(undefined)).toBe("Prix sur demande");
  });
});

describe("formatSurface", () => {
  it("formats a numeric surface with the m² suffix", () => {
    expect(formatSurface(95)).toBe("95 m²");
  });

  it("returns an em dash placeholder when the surface is missing", () => {
    expect(formatSurface(null)).toBe("—");
    expect(formatSurface(undefined)).toBe("—");
  });
});

describe("slugify", () => {
  it("lowercases, strips accents and hyphenates spaces", () => {
    expect(slugify("Résidence HEDI 3")).toBe("residence-hedi-3");
  });

  it("removes leading and trailing hyphens produced by special characters", () => {
    expect(slugify("  Étage n°2 !!")).toBe("etage-n-2");
  });
});
