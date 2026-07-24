import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EDITORIAL_EASE, REVEAL_VIEWPORT_MARGIN } from "./presets";
import { formatStatValue, parseStatValue } from "./statValue";

interface AnimatedNumberProps {
  /** Valeur éditoriale telle que saisie en admin ("30+", "12 500 m²"…). */
  value: string;
  className?: string;
  duration?: number;
}

/**
 * Compte de 0 jusqu'à la valeur numérique contenue dans `value` lorsque
 * l'élément devient visible, en préservant préfixe/suffixe/format. Si la
 * valeur ne contient pas de nombre ou si l'utilisateur préfère réduire les
 * animations, la valeur est affichée telle quelle.
 */
export function AnimatedNumber({
  value,
  className,
  duration = 1.6,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, {
    once: true,
    margin: REVEAL_VIEWPORT_MARGIN,
  });
  const prefersReducedMotion = useReducedMotion();

  const parsed = parseStatValue(value);
  const shouldAnimate = parsed !== null && !prefersReducedMotion;

  const [display, setDisplay] = useState(() =>
    shouldAnimate ? formatStatValue(parsed, 0) : value,
  );

  useEffect(() => {
    if (!shouldAnimate) {
      setDisplay(value);
      return;
    }
    if (!isInView) {
      return;
    }

    const controls = animate(0, parsed.target, {
      duration,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => setDisplay(formatStatValue(parsed, latest)),
      // Réaffiche la valeur d'origine à la fin pour une fidélité exacte.
      onComplete: () => setDisplay(parsed.original),
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `parsed` est dérivé de `value`
  }, [isInView, shouldAnimate, value, duration]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
