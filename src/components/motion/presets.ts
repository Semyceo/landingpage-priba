import type { Transition, Variants } from "motion/react";

/**
 * Courbe "éditoriale" partagée avec le thème CSS (--ease-editorial) :
 * départ rapide, atterrissage très doux, signature des sites magazine.
 */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const editorialTransition = (
  duration = 0.8,
  delay = 0,
): Transition => ({
  duration,
  delay,
  ease: EDITORIAL_EASE,
});

/** Apparition en fondu + translation, pour les variants orchestrés. */
export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: editorialTransition() },
};

/** Ligne de titre qui sort d'un masque (parent avec overflow-hidden). */
export const maskedLineVariants: Variants = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition: editorialTransition(0.9) },
};

/** Trait décoratif qui se dessine horizontalement. */
export const drawLineVariants: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: editorialTransition(0.9, 0.2) },
};

/**
 * Marge de viewport pour les déclencheurs "once" : étend la zone de détection
 * très loin vers le haut, si bien qu'un élément déjà dépassé (scroll rapide,
 * arrivée par ancre) est immédiatement révélé au lieu de rester masqué.
 */
export const REVEAL_VIEWPORT_MARGIN = "100000px 0px 0px 0px";
