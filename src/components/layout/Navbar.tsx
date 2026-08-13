import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { Menu, X } from "lucide-react";
import { NavLink } from "react-router";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/projets", label: "Nos projets" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 24);
  });

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur-md transition-shadow duration-300",
        isScrolled && "shadow-[0_8px_30px_-12px_rgba(11,30,51,0.25)]",
      )}
    >
      <Container
        className={cn(
          "flex items-center justify-between transition-[height] duration-300 ease-out",
          isScrolled ? "h-16" : "h-20",
        )}
      >
        <NavLink
          to="/"
          className="flex items-center"
          onClick={() => setIsOpen(false)}
        >
          <img
            src="/logo-priba.svg"
            alt="PRIBA Promotion Immobilière Ben Ayed"
            width={252}
            height={110}
            fetchPriority="high"
            className={cn(
              "w-auto transition-[height] duration-300 ease-out",
              isScrolled ? "h-9" : "h-11",
            )}
          />
        </NavLink>

        <nav className="hidden items-center gap-10 md:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "text-sm font-medium uppercase tracking-wider text-stone transition-colors hover:text-navy",
                  isActive && "text-navy",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <Button as="link" to="/contact" size="md" variant="secondary">
            Demander un devis
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full p-2 text-navy md:hidden"
          aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </Container>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line/70 bg-ivory md:hidden"
            aria-label="Navigation mobile"
          >
            <Container className="flex flex-col gap-4 py-6">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "text-base font-medium text-stone transition-colors hover:text-navy",
                      isActive && "text-navy",
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Button
                as="link"
                to="/contact"
                size="md"
                variant="secondary"
                onClick={() => setIsOpen(false)}
                className="mt-2 self-start"
              >
                Demander un devis
              </Button>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
