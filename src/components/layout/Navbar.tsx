import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink } from "react-router";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/projets", label: "Nos projets" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur-md">
      <Container className="flex h-20 items-center justify-between">
        <NavLink
          to="/"
          className="font-display text-2xl tracking-wide text-navy"
          onClick={() => setIsOpen(false)}
        >
          PRIBA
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

      {isOpen && (
        <nav
          className="border-t border-line/70 bg-ivory md:hidden"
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
        </nav>
      )}
    </header>
  );
}
