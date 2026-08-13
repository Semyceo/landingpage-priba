import { Link } from "react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { useSiteSettings } from "@/features/catalog/hooks/useSiteSettings";
import { getContactSettings } from "@/features/catalog/settingsTypes";
import { SocialLinks } from "@/components/layout/SocialLinks";

export function Footer() {
  const { settings } = useSiteSettings();
  const contact = getContactSettings(settings);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-ivory/80">
      <StaggerGroup amount={0.2}>
        <Container className="grid gap-12 py-16 md:grid-cols-3">
          <StaggerItem>
            <img
              src="/logo-priba-inverse.svg"
              alt="PRIBA Promotion Immobilière Ben Ayed"
              width={252}
              height={110}
              loading="lazy"
              decoding="async"
              className="h-12 w-auto"
            />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
              Promotion Immobilière Ben Ayed — Entreprise familiale fondée en
              1989, PRIBA conçoit et livre des résidences haut standing en
              Tunisie, du plan à la remise des clés.
            </p>
          </StaggerItem>

          <StaggerItem>
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-soft">
              Navigation
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ivory/70">
              <li>
                <Link className="hover:text-ivory" to="/">
                  Accueil
                </Link>
              </li>
              <li>
                <Link className="hover:text-ivory" to="/projets">
                  Nos projets
                </Link>
              </li>
              <li>
                <Link className="hover:text-ivory" to="/contact">
                  Demander un devis
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem>
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-soft">
              Contact
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ivory/70">
              {contact.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>{contact.phone}</span>
                </li>
              )}
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                <a href={`mailto:${contact.email}`} className="hover:text-ivory">
                  {contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>{contact.address}</span>
              </li>
            </ul>
          </StaggerItem>
        </Container>
      </StaggerGroup>

      <div className="border-t border-ivory/10 py-16">
        <Container className="grid gap-12 md:grid-cols-3 md:items-center">
          <div className="overflow-hidden rounded-2xl border border-ivory/10 md:col-span-2">
            <iframe
              title="Localisation PRIBA"
              src={`https://www.google.com/maps?q=${encodeURIComponent(contact.address)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-64 w-full border-0"
            />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-soft">
              Suivez-nous
            </p>
            <p className="mt-3 max-w-xs text-sm text-ivory/70">
              {contact.address}
            </p>
            <SocialLinks className="mt-5 flex gap-3" />
          </div>
        </Container>
      </div>

      <div className="border-t border-ivory/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-ivory/50 md:flex-row md:items-center md:justify-between">
          <p>© {year} PRIBA — Promotion Immobilière Ben Ayed. Tous droits réservés.</p>
          <p>Visuels d'illustration, non contractuels.</p>
        </Container>
      </div>
    </footer>
  );
}
