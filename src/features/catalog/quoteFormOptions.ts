import type { ProjectUnits } from "@/features/catalog/api/catalogService";

export interface BienOption {
  value: string;
  label: string;
}

export function getUniqueBlocs(units: ProjectUnits): string[] {
  const blocs = new Set<string>();
  for (const unit of [
    ...units.appartements,
    ...units.parkings,
    ...units.celliers,
  ]) {
    if (unit.bloc) blocs.add(unit.bloc);
  }
  return Array.from(blocs).sort((a, b) => a.localeCompare(b, "fr"));
}

export function getBienOptions(units: ProjectUnits, bloc: string): BienOption[] {
  const options: BienOption[] = [];

  for (const a of units.appartements) {
    if (bloc && a.bloc !== bloc) continue;
    options.push({
      value: `appartement:${a.id}`,
      label: `Appartement ${a.reference ?? a.id} — ${a.type_appartement ?? "type non précisé"}${
        a.etage !== null ? ` (étage ${a.etage})` : ""
      }`,
    });
  }

  for (const p of units.parkings) {
    if (bloc && p.bloc !== bloc) continue;
    options.push({
      value: `parking:${p.id}`,
      label: `Place de parking ${p.reference ?? p.id}`,
    });
  }

  for (const c of units.celliers) {
    if (bloc && c.bloc !== bloc) continue;
    options.push({
      value: `cellier:${c.id}`,
      label: `Cellier ${c.reference ?? c.id}`,
    });
  }

  return options;
}
