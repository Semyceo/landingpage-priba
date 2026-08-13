import { describe, expect, it } from "vitest";
import { parseAllowedOrigins } from "./allowedOrigins.js";

describe("parseAllowedOrigins", () => {
  it("accepte une origine unique", () => {
    expect(parseAllowedOrigins("https://priba.tn")).toEqual([
      "https://priba.tn",
    ]);
  });

  it("accepte plusieurs origines séparées par des virgules", () => {
    expect(
      parseAllowedOrigins(
        "https://priba.tn, https://www.priba.tn,https://priba-vitrine.onrender.com",
      ),
    ).toEqual([
      "https://priba.tn",
      "https://www.priba.tn",
      "https://priba-vitrine.onrender.com",
    ]);
  });

  it("ignore les valeurs vides", () => {
    expect(parseAllowedOrigins("https://priba.tn, ,")).toEqual([
      "https://priba.tn",
    ]);
  });
});
