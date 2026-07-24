import { useMemo, useState } from "react";
import { Badge, normalizeStatus } from "@/components/ui/Badge";
import { formatPrice, formatSurface } from "@/lib/utils";
import type {
  PribaSiteCatalogAppartementRow,
  PribaSiteCatalogCellierRow,
  PribaSiteCatalogParkingRow,
} from "@/types/database";
import type { ProjectUnits } from "@/features/catalog/api/catalogService";

type UnitTab = "appartements" | "parkings" | "celliers";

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

export function UnitsTable({ units }: { units: ProjectUnits }) {
  const availableTabs = (Object.keys(TAB_LABELS) as UnitTab[]).filter(
    (tab) => units[tab].length > 0,
  );
  const [activeTab, setActiveTab] = useState<UnitTab>(
    availableTabs[0] ?? "appartements",
  );
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]["value"]>("all");

  const rows = units[activeTab];
  const filteredRows = useMemo(() => {
    if (statusFilter === "all") return rows;
    return rows.filter((row) => normalizeStatus(row.statut) === statusFilter);
  }, [rows, statusFilter]);

  if (availableTabs.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {availableTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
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
              <th className="px-4 py-3">Prix</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-stone">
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
                <td className="px-4 py-3">
                  {formatPrice(
                    "prix_vente_ttc" in row
                      ? (row as
                          | PribaSiteCatalogAppartementRow
                          | PribaSiteCatalogCellierRow).prix_vente_ttc
                      : (row as PribaSiteCatalogParkingRow).prix_vente,
                  )}
                </td>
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
