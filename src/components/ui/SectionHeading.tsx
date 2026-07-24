import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
  /**
   * Niveau de titre HTML à utiliser. `"h1"` doit être réservé au titre
   * principal de la page (un seul par page) ; les sections internes
   * utilisent `"h2"` par défaut pour préserver une structure de document
   * accessible.
   */
  titleAs?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  className,
  titleAs: TitleTag = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-deep">
          {eyebrow}
        </p>
      )}
      <TitleTag className="mt-3 font-display text-3xl text-navy sm:text-4xl">
        {title}
      </TitleTag>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-stone">{subtitle}</p>
      )}
    </div>
  );
}
