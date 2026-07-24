import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { fadeUpVariants, REVEAL_VIEWPORT_MARGIN } from "./presets";

interface StaggerGroupProps {
  children: ReactNode;
  /** Délai entre chaque enfant, en secondes. */
  stagger?: number;
  delay?: number;
  /** Part du groupe qui doit être visible pour déclencher (0 à 1). */
  amount?: number;
  className?: string;
}

/**
 * Conteneur qui orchestre l'apparition en cascade de ses `StaggerItem`
 * lorsque le groupe entre dans le viewport (une seule fois).
 */
export function StaggerGroup({
  children,
  stagger = 0.12,
  delay = 0,
  amount = 0.15,
  className,
}: StaggerGroupProps) {
  const groupVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount, margin: REVEAL_VIEWPORT_MARGIN }}
      variants={groupVariants}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={fadeUpVariants}>
      {children}
    </motion.div>
  );
}
