import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EDITORIAL_EASE, REVEAL_VIEWPORT_MARGIN } from "./presets";

type Direction = "up" | "down" | "left" | "right" | "none";

const OFFSET = 28;

const DIRECTION_OFFSETS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: OFFSET },
  down: { x: 0, y: -OFFSET },
  left: { x: OFFSET, y: 0 },
  right: { x: -OFFSET, y: 0 },
  none: { x: 0, y: 0 },
};

interface RevealProps {
  children: ReactNode;
  /** Direction d'où arrive l'élément (up = monte vers sa position). */
  direction?: Direction;
  delay?: number;
  duration?: number;
  /** Part de l'élément qui doit être visible pour déclencher (0 à 1). */
  amount?: number;
  /** Si vrai, l'animation joue dès le montage au lieu d'attendre le scroll. */
  immediate?: boolean;
  className?: string;
}

/**
 * Révèle son contenu en fondu + translation lorsque l'élément entre dans le
 * viewport (une seule fois). `prefers-reduced-motion` est respecté via le
 * MotionConfig global (les translations sont neutralisées, le fondu reste).
 */
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.8,
  amount = 0.25,
  immediate = false,
  className,
}: RevealProps) {
  const { x, y } = DIRECTION_OFFSETS[direction];

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y }}
      {...(immediate
        ? { animate: { opacity: 1, x: 0, y: 0 } }
        : {
            whileInView: { opacity: 1, x: 0, y: 0 },
            viewport: { once: true, amount, margin: REVEAL_VIEWPORT_MARGIN },
          })}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
