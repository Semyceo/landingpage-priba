import { AlertTriangle, Loader2, PackageOpen } from "lucide-react";

export function LoadingState({ label = "Chargement…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 py-24 text-stone"
    >
      <Loader2 className="h-6 w-6 animate-spin text-gold" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-16 text-center text-red-700"
    >
      <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-ivory-soft px-6 py-16 text-center text-stone">
      <PackageOpen className="h-6 w-6 text-gold" aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
