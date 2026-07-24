import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { editorialTransition, REVEAL_VIEWPORT_MARGIN } from "./presets";

interface ImageRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Révèle une image façon "rideau" : le cadre s'ouvre du haut vers le bas
 * pendant que l'image dé-zoome légèrement. Effet signature des sites
 * éditoriaux, déclenché une seule fois à l'entrée dans le viewport.
 *
 * Important : l'observation se fait sur le conteneur externe (non clippé) car
 * IntersectionObserver tient compte du clip-path de l'élément observé — un
 * élément entièrement clippé aurait un ratio d'intersection nul et ne se
 * déclencherait jamais.
 */
export function ImageReveal({ children, className, delay = 0 }: ImageRevealProps) {
  const curtainVariants: Variants = {
    hidden: { clipPath: "inset(0% 0% 100% 0%)" },
    visible: {
      clipPath: "inset(0% 0% 0% 0%)",
      transition: editorialTransition(1.1, delay),
    },
  };

  const zoomVariants: Variants = {
    hidden: { scale: 1.15 },
    visible: { scale: 1, transition: editorialTransition(1.4, delay) },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2, margin: REVEAL_VIEWPORT_MARGIN }}
    >
      <motion.div
        variants={curtainVariants}
        className={cn("h-full w-full overflow-hidden rounded-[inherit]")}
      >
        <motion.div variants={zoomVariants} className="h-full w-full">
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
