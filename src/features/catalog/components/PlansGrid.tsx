import type { PribaSiteMediaRow } from "@/types/database";

function mediaUrl(media: PribaSiteMediaRow): string {
  return media.external_url ?? media.storage_path ?? "";
}

export function PlansGrid({ plans }: { plans: PribaSiteMediaRow[] }) {
  if (plans.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <figure
            key={plan.id}
            className="overflow-hidden rounded-2xl border border-line bg-white"
          >
            <img
              src={mediaUrl(plan)}
              alt={plan.alt_text}
              loading="lazy"
              className="aspect-[4/3] w-full bg-ivory-soft object-contain p-2"
            />
            {(plan.caption || plan.unit_type) && (
              <figcaption className="border-t border-line px-4 py-3 text-sm font-medium text-navy">
                {plan.caption ?? plan.unit_type}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      <p className="mt-4 text-xs italic text-stone-light">
        Plans à titre indicatif — illustration non contractuelle.
      </p>
    </div>
  );
}
