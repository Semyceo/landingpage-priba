import { describe, expect, it } from "vitest";
import { formatStatValue, parseStatValue } from "./statValue";

describe("parseStatValue", () => {
  it("parse un nombre entier simple", () => {
    expect(parseStatValue("350")).toEqual({
      original: "350",
      prefix: "",
      suffix: "",
      target: 350,
      decimals: 0,
      grouped: false,
    });
  });

  it("parse un nombre suivi d'un suffixe", () => {
    expect(parseStatValue("30+")).toMatchObject({
      target: 30,
      prefix: "",
      suffix: "+",
    });
  });

  it("parse un pourcentage", () => {
    expect(parseStatValue("98%")).toMatchObject({
      target: 98,
      suffix: "%",
    });
  });

  it("parse un préfixe avant le nombre", () => {
    expect(parseStatValue("+de 30 ans")).toMatchObject({
      prefix: "+de ",
      target: 30,
      suffix: " ans",
    });
  });

  it("parse un nombre groupé avec espaces", () => {
    expect(parseStatValue("12 500 m²")).toMatchObject({
      target: 12500,
      grouped: true,
      suffix: " m²",
    });
  });

  it("parse un nombre décimal à virgule", () => {
    expect(parseStatValue("4,8")).toMatchObject({
      target: 4.8,
      decimals: 1,
    });
  });

  it("retourne null quand il n'y a aucun chiffre", () => {
    expect(parseStatValue("—")).toBeNull();
    expect(parseStatValue("")).toBeNull();
  });
});

describe("formatStatValue", () => {
  it("formate une valeur intermédiaire en respectant préfixe et suffixe", () => {
    const parsed = parseStatValue("30+");
    expect(parsed).not.toBeNull();
    expect(formatStatValue(parsed!, 12)).toBe("12+");
  });

  it("arrondit à l'entier quand la cible est entière", () => {
    const parsed = parseStatValue("350");
    expect(formatStatValue(parsed!, 127.6)).toBe("128");
  });

  it("conserve les décimales à virgule", () => {
    const parsed = parseStatValue("4,8");
    expect(formatStatValue(parsed!, 3.14)).toBe("3,1");
  });

  it("regroupe les milliers avec des espaces quand l'original l'était", () => {
    const parsed = parseStatValue("12 500 m²");
    expect(formatStatValue(parsed!, 9800)).toBe("9 800 m²");
  });
});
