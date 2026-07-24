import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

interface ParallaxProps {
  children: ReactNode;
  /**
   * Amplitude du déplacement vertical en pourcentage de la hauteur de
   * l'élément. L'élément se déplace de -amplitude/2 à +amplitude/2 pendant
   * sa traversée du viewport.
   */
  amplitude?: number;
  className?: string;
}

/**
 * Déplace doucement son contenu à la verticale pendant le scroll pour créer
 * un effet de profondeur. Désactivé si l'utilisateur préfère réduire les
 * animations.
 */
export function Parallax({ children, amplitude = 12, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${amplitude / 2}%`, `${amplitude / 2}%`],
  );

  return (
    <motion.div
      ref={ref}
      className={className}
      style={prefersReducedMotion ? undefined : { y }}
    >
      {children}
    </motion.div>
  );
}
