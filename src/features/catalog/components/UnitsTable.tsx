import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpWideNarrow } from "lucide-react";
import { Badge, normalizeStatus } from "@/components/ui/Badge";
import { formatPrice, formatSurface } from "@/lib/utils";
import type {
  FiltersConfig,
  PribaSiteCatalogAppartementRow,
  PribaSiteCatalogCellierRow,
  PribaSiteCatalogParkingRow,
} from "@/types/database";
import type { ProjectUnits } from "@/features/catalog/api/catalogService";

type UnitTab = "appartements" | "parkings" | "celliers";
type SurfaceSort = "none" | "asc" | "desc";
type UnitRow =
  | PribaSiteCatalogAppartementRow
  | PribaSiteCatalogParkingRow
  | PribaSiteCatalogCellierRow;

const TAB_LABELS: Record<UnitTab, string> = {
  appartements: "Appartements",
  parkings: "Places de parking",
  celliers: "Celliers",
};

const STATUS_FILTERS = [
  { value: "all", label: "Tous les statuts" },
  { value: "disponible", label: "Disponible" },
  { value: "reserve", label: "Réservé" },
  { value: "vendu", label: "Vendu" },
] as const;

const FLOOR_ALL = "all";
const TYPE_ALL = "all";

export function UnitsTable({
  units,
  filtersConfig,
}: {
  units: ProjectUnits;
  filtersConfig: FiltersConfig;
}) {
  const availableTabs = (Object.keys(TAB_LABELS) as UnitTab[]).filter(
    (tab) => units[tab].length > 0,
  );
  const [activeTab, setActiveTab] = useState<UnitTab>(
    availableTabs[0] ?? "appartements",
  );
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]["value"]>("all");
  const [floorFilter, setFloorFilter] = useState<string>(FLOOR_ALL);
  const [typeFilter, setTypeFilter] = useState<string>(TYPE_ALL);
  const [surfaceSort, setSurfaceSort] = useState<SurfaceSort>("none");

  const rows = units[activeTab];
  const hasSurface = activeTab !== "parkings";

  const floorOptions = useMemo(() => {
    if (activeTab !== "appartements") return [];
    const floors = new Set<number>();
    for (const row of units.appartements) {
      if (row.etage !== null) floors.add(row.etage);
    }
    return Array.from(floors).sort((a, b) => a - b);
  }, [units.appartements, activeTab]);

  const typeOptions = useMemo(() => {
    if (activeTab !== "appartements") return [];
    const types = new Set<string>();
    for (const row of units.appartements) {
      if (row.type_appartement) types.add(row.type_appartement);
    }
    return Array.from(types).sort((a, b) => a.localeCompare(b, "fr"));
  }, [units.appartements, activeTab]);

  const filteredRows = useMemo(() => {
    let result: UnitRow[] = rows;

    if (statusFilter !== "all") {
      result = result.filter(
        (row) => normalizeStatus(row.statut) === statusFilter,
      );
    }

    if (
      filtersConfig.floorFilter &&
      activeTab === "appartements" &&
      floorFilter !== FLOOR_ALL
    ) {
      result = result.filter(
        (row) =>
          (row as PribaSiteCatalogAppartementRow).etage === Number(floorFilter),
      );
    }

    if (
      filtersConfig.typeFilter &&
      activeTab === "appartements" &&
      typeFilter !== TYPE_ALL
    ) {
      result = result.filter(
        (row) =>
          (row as PribaSiteCatalogAppartementRow).type_appartement ===
          typeFilter,
      );
    }

    if (filtersConfig.surfaceSort && hasSurface && surfaceSort !== "none") {
      result = [...result].sort((a, b) => {
        const surfaceA =
          (a as PribaSiteCatalogAppartementRow | PribaSiteCatalogCellierRow)
            .surface ?? 0;
        const surfaceB =
          (b as PribaSiteCatalogAppartementRow | PribaSiteCatalogCellierRow)
            .surface ?? 0;
        return surfaceSort === "asc" ? surfaceA - surfaceB : surfaceB - surfaceA;
      });
    }

    return result;
  }, [
    rows,
    statusFilter,
    floorFilter,
    typeFilter,
    surfaceSort,
    activeTab,
    filtersConfig,
    hasSurface,
  ]);

  if (availableTabs.length === 0) {
    return null;
  }

  function handleTabChange(tab: UnitTab) {
    setActiveTab(tab);
    setFloorFilter(FLOOR_ALL);
    setTypeFilter(TYPE_ALL);
    setSurfaceSort("none");
  }

  const columnCount =
    2 +
    (activeTab === "appartements" ? 2 : 0) +
    1 +
    (filtersConfig.showPrice ? 1 : 0) +
    1;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {availableTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabChange(tab)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-navy text-ivory"
                  : "bg-ivory-soft text-stone hover:bg-line"
              }`}
            >
              {TAB_LABELS[tab]} ({units[tab].length})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          {filtersConfig.floorFilter &&
            activeTab === "appartements" &&
            floorOptions.length > 0 && (
              <select
                value={floorFilter}
                onChange={(event) => setFloorFilter(event.target.value)}
                aria-label="Filtrer par étage"
                className="rounded-full border border-line bg-white px-4 py-2 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
              >
                <option value={FLOOR_ALL}>Tous les étages</option>
                {floorOptions.map((floor) => (
                  <option key={floor} value={floor}>
                    Étage {floor}
                  </option>
                ))}
              </select>
            )}

          {filtersConfig.typeFilter &&
            activeTab === "appartements" &&
            typeOptions.length > 0 && (
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                aria-label="Filtrer par type"
                className="rounded-full border border-line bg-white px-4 py-2 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
              >
                <option value={TYPE_ALL}>Tous les types</option>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            )}

          {filtersConfig.surfaceSort && hasSurface && (
            <button
              type="button"
              onClick={() =>
                setSurfaceSort((prev) =>
                  prev === "asc" ? "desc" : prev === "desc" ? "none" : "asc",
                )
              }
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm text-navy hover:bg-ivory-soft"
            >
              {surfaceSort === "desc" ? (
                <ArrowDownWideNarrow className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ArrowUpWideNarrow className="h-4 w-4" aria-hidden="true" />
              )}
              Surface
              {surfaceSort === "asc" && " croissante"}
              {surfaceSort === "desc" && " décroissante"}
            </button>
          )}

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as (typeof STATUS_FILTERS)[number]["value"],
              )
            }
            aria-label="Filtrer par statut"
            className="rounded-full border border-line bg-white px-4 py-2 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
          >
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-ivory-soft text-xs uppercase tracking-wider text-stone">
            <tr>
              <th className="px-4 py-3">Référence</th>
              <th className="px-4 py-3">Bloc</th>
              {activeTab === "appartements" && (
                <>
                  <th className="px-4 py-3">Étage</th>
                  <th className="px-4 py-3">Type</th>
                </>
              )}
              <th className="px-4 py-3">Surface</th>
              {filtersConfig.showPrice && <th className="px-4 py-3">Prix</th>}
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={columnCount} className="px-4 py-8 text-center text-stone">
                  Aucune unité ne correspond à ce filtre.
                </td>
              </tr>
            )}
            {filteredRows.map((row) => (
              <tr key={row.id} className="text-navy">
                <td className="px-4 py-3 font-medium">{row.reference ?? "—"}</td>
                <td className="px-4 py-3">{row.bloc ?? "—"}</td>
                {activeTab === "appartements" && (
                  <>
                    <td className="px-4 py-3">
                      {(row as PribaSiteCatalogAppartementRow).etage ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {(row as PribaSiteCatalogAppartementRow).type_appartement ??
                        "—"}
                    </td>
                  </>
                )}
                <td className="px-4 py-3">
                  {formatSurface(
                    (row as PribaSiteCatalogAppartementRow | PribaSiteCatalogCellierRow)
                      .surface,
                  )}
                </td>
                {filtersConfig.showPrice && (
                  <td className="px-4 py-3">
                    {formatPrice(
                      "prix_vente_ttc" in row
                        ? (row as
                            | PribaSiteCatalogAppartementRow
                            | PribaSiteCatalogCellierRow).prix_vente_ttc
                        : (row as PribaSiteCatalogParkingRow).prix_vente,
                    )}
                  </td>
                )}
                <td className="px-4 py-3">
                  <Badge status={row.statut} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
