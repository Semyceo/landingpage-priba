import { cn } from "@/lib/utils";

type Status = "disponible" | "reserve" | "vendu" | "neutral";

const statusClasses: Record<Status, string> = {
  disponible: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  reserve: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  vendu: "bg-stone-100 text-stone ring-1 ring-stone-200",
  neutral: "bg-gold-soft text-navy ring-1 ring-gold/40",
};

const statusLabels: Record<Status, string> = {
  disponible: "Disponible",
  reserve: "Réservé",
  vendu: "Vendu",
  neutral: "—",
};

export function normalizeStatus(rawStatus: string | null | undefined): Status {
  if (!rawStatus) return "neutral";
  const value = rawStatus
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (value.includes("dispon")) return "disponible";
  if (value.includes("reserv")) return "reserve";
  if (value.includes("vendu")) return "vendu";
  return "neutral";
}

export function Badge({
  status,
  className,
}: {
  status: string | null | undefined;
  className?: string;
}) {
  const normalized = normalizeStatus(status);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide",
        statusClasses[normalized],
        className,
      )}
    >
      {statusLabels[normalized]}
    </span>
  );
}
