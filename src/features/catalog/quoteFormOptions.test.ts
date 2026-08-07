import { describe, expect, it } from "vitest";
import { getUniqueBlocs, getBienOptions } from "./quoteFormOptions";
import type { ProjectUnits } from "@/features/catalog/api/catalogService";

function makeUnits(overrides: Partial<ProjectUnits> = {}): ProjectUnits {
  return {
    appartements: [],
    parkings: [],
    celliers: [],
    ...overrides,
  };
}

describe("getUniqueBlocs", () => {
  it("returns unique, sorted, non-null blocs across all unit types", () => {
    const units = makeUnits({
      appartements: [
        { id: "a1", immeuble_id: "im1", reference: "A1", bloc: "B", etage: 1, surface: 80, type_appartement: "S+2", orientation: null, prix_vente_ttc: 200000, statut: "disponible" },
        { id: "a2", immeuble_id: "im1", reference: "A2", bloc: "A", etage: 2, surface: 90, type_appartement: "S+3", orientation: null, prix_vente_ttc: 220000, statut: "disponible" },
      ],
      parkings: [
        { id: "p1", immeuble_id: "im1", reference: "P1", bloc: "A", prix_vente: 10000, statut: "disponible" },
      ],
      celliers: [
        { id: "c1", immeuble_id: "im1", reference: "C1", bloc: null, surface: 4, prix_vente_ttc: 5000, statut: "disponible" },
      ],
    });

    expect(getUniqueBlocs(units)).toEqual(["A", "B"]);
  });
});

describe("getBienOptions", () => {
  const units = makeUnits({
    appartements: [
      { id: "a1", immeuble_id: "im1", reference: "A1", bloc: "B", etage: 1, surface: 80, type_appartement: "S+2", orientation: null, prix_vente_ttc: 200000, statut: "disponible" },
    ],
    parkings: [
      { id: "p1", immeuble_id: "im1", reference: "P1", bloc: "A", prix_vente: 10000, statut: "disponible" },
    ],
  });

  it("returns every unit across categories when no bloc is given", () => {
    expect(getBienOptions(units, "")).toHaveLength(2);
  });

  it("filters by bloc across all categories", () => {
    const result = getBienOptions(units, "A");
    expect(result).toHaveLength(1);
    expect(result[0].value).toBe("parking:p1");
  });
});
