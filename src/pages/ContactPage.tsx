import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { env } from "@/lib/env";
import { useSiteSettings } from "@/features/catalog/hooks/useSiteSettings";
import { getContactSettings } from "@/features/catalog/settingsTypes";
import { catalogService } from "@/features/catalog/api/catalogService";
import { getUniqueBlocs, getBienOptions } from "@/features/catalog/quoteFormOptions";
import { buildWhatsAppUrl } from "@/features/catalog/buildWhatsAppMessage";
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "@/features/catalog/contactFormValidation";
import type { PribaSiteCatalogImmeubleRow } from "@/types/database";
import type { ProjectUnits } from "@/features/catalog/api/catalogService";
import { Seo } from "@/components/seo/Seo";
import {
  buildBreadcrumbList,
  buildContactPage,
  buildGraph,
} from "@/lib/seo/structuredData";

const EMPTY_FORM: ContactFormValues = {
  fullName: "",
  email: "",
  phone: "",
  message: "",
  residenceSlug: "",
  residenceLabel: "",
  bloc: "",
  bienLabel: "",
};

type EmailStatus = "idle" | "sending" | "sent" | "error";

export function ContactPage() {
  const { settings } = useSiteSettings();
  const contact = getContactSettings(settings);

  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [emailStatus, setEmailStatus] = useState<EmailStatus>("idle");

  const [residences, setResidences] = useState<PribaSiteCatalogImmeubleRow[]>([]);
  const [residenceUnits, setResidenceUnits] = useState<ProjectUnits | null>(null);
  const [selectedBienValue, setSelectedBienValue] = useState("");
  const latestResidenceSlugRef = useRef("");

  useEffect(() => {
    catalogService.listPublishedProjects().then(setResidences).catch(() => {
      setResidences([]);
    });
  }, []);

  function handleChange(field: keyof ContactFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function handleResidenceChange(slug: string) {
    latestResidenceSlugRef.current = slug;

    const residence = residences.find((item) => item.slug === slug);
    setValues((prev) => ({
      ...prev,
      residenceSlug: slug,
      residenceLabel: residence?.nom_projet ?? "",
      bloc: "",
      bienLabel: "",
    }));
    setSelectedBienValue("");
    setResidenceUnits(null);

    if (!slug) return;
    catalogService
      .getProjectDetailBySlug(slug)
      .then((detail) => {
        if (latestResidenceSlugRef.current !== slug) return; // réponse obsolète, on l'ignore
        setResidenceUnits(detail?.units ?? null);
      })
      .catch(() => {
        if (latestResidenceSlugRef.current !== slug) return;
        setResidenceUnits(null);
      });
  }

  function handleBlocChange(bloc: string) {
    setValues((prev) => ({ ...prev, bloc, bienLabel: "" }));
    setSelectedBienValue("");
  }

  function handleBienChange(value: string, label: string) {
    setSelectedBienValue(value);
    setValues((prev) => ({ ...prev, bienLabel: label }));
  }

  function runValidation(): boolean {
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!runValidation()) return;

    if (!env.VITE_QUOTE_API_URL) {
      setEmailStatus("error");
      return;
    }

    setEmailStatus("sending");
    try {
      const response = await fetch(`${env.VITE_QUOTE_API_URL}/api/quote-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("Envoi impossible");
      setEmailStatus("sent");
      setValues(EMPTY_FORM);
      setSelectedBienValue("");
      setResidenceUnits(null);
    } catch {
      setEmailStatus("error");
    }
  }

  function handleWhatsAppClick() {
    if (!runValidation()) return;
    window.open(buildWhatsAppUrl(values), "_blank", "noopener,noreferrer");
  }

  const blocOptions = residenceUnits ? getUniqueBlocs(residenceUnits) : [];
  const bienOptions = residenceUnits
    ? getBienOptions(residenceUnits, values.bloc)
    : [];

  return (
    <div className="py-20 sm:py-24">
      <Seo
        title="Contact & demande de devis"
        description="Contactez PRIBA pour organiser une visite, demander un devis ou réserver un appartement, une place de parking ou un cellier dans l'une de nos résidences en Tunisie."
        path="/contact"
        jsonLd={buildGraph([
          buildBreadcrumbList([
            { name: "Accueil", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
          buildContactPage(contact),
        ])}
      />
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <Reveal immediate>
          <SectionHeading
            titleAs="h1"
            eyebrow="Devis"
            title="Parlons de votre projet"
            subtitle="Notre équipe commerciale vous répond rapidement pour organiser une visite ou répondre à vos questions."
          />

          <div className="mt-10 space-y-4 text-sm text-stone">
            {contact.phone && (
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gold" aria-hidden="true" />
                {contact.phone}
              </p>
            )}
            <p className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-gold" aria-hidden="true" />
              <a href={`mailto:${contact.email}`} className="hover:text-navy">
                {contact.email}
              </a>
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-gold" aria-hidden="true" />
              {contact.address}
            </p>
          </div>
        </Reveal>

        <Reveal
          immediate
          delay={0.15}
          className="rounded-3xl border border-line bg-white p-8"
        >
          {emailStatus === "sent" ? (
            <motion.div
              className="flex flex-col items-center gap-4 py-12 text-center"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.15 }}
              >
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              </motion.span>
              <h2 className="font-display text-2xl text-navy">
                Merci pour votre message&nbsp;!
              </h2>
              <p className="max-w-sm text-sm text-stone">
                Un conseiller PRIBA vous recontactera très prochainement.
              </p>
              <Button variant="ghost" onClick={() => setEmailStatus("idle")}>
                Envoyer un autre message
              </Button>
            </motion.div>
          ) : (
            <form onSubmit={handleEmailSubmit} className="space-y-5" noValidate>
              <div>
                <label htmlFor="fullName" className="text-sm font-medium text-navy">
                  Nom complet
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={values.fullName}
                  onChange={(event) => handleChange("fullName", event.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="text-sm font-medium text-navy">
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={values.email}
                    onChange={(event) => handleChange("email", event.target.value)}
                    className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="phone" className="text-sm font-medium text-navy">
                    Téléphone (optionnel)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={values.phone}
                    onChange={(event) => handleChange("phone", event.target.value)}
                    className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="residence" className="text-sm font-medium text-navy">
                    Résidence (optionnel)
                  </label>
                  <select
                    id="residence"
                    value={values.residenceSlug}
                    onChange={(event) => handleResidenceChange(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <option value="">Peu importe</option>
                    {residences.map((residence) => (
                      <option key={residence.slug} value={residence.slug}>
                        {residence.nom_projet}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bloc" className="text-sm font-medium text-navy">
                    Bloc (optionnel)
                  </label>
                  <select
                    id="bloc"
                    value={values.bloc}
                    onChange={(event) => handleBlocChange(event.target.value)}
                    disabled={blocOptions.length === 0}
                    className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-50"
                  >
                    <option value="">Peu importe</option>
                    {blocOptions.map((bloc) => (
                      <option key={bloc} value={bloc}>
                        {bloc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bien" className="text-sm font-medium text-navy">
                    Bien souhaité (optionnel)
                  </label>
                  <select
                    id="bien"
                    value={selectedBienValue}
                    onChange={(event) => {
                      const option = bienOptions.find(
                        (item) => item.value === event.target.value,
                      );
                      handleBienChange(event.target.value, option?.label ?? "");
                    }}
                    disabled={bienOptions.length === 0}
                    className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-50"
                  >
                    <option value="">Peu importe</option>
                    {bienOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="message" className="text-sm font-medium text-navy">
                  Votre message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  value={values.message}
                  onChange={(event) => handleChange("message", event.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-ivory-soft px-4 py-3 text-sm text-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="submit"
                  size="lg"
                  variant="secondary"
                  className="flex-1"
                  disabled={emailStatus === "sending"}
                >
                  {emailStatus === "sending" ? "Envoi…" : "Envoyer par e-mail"}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="ghost"
                  className="flex-1"
                  onClick={handleWhatsAppClick}
                >
                  Envoyer sur WhatsApp
                </Button>
              </div>
              {emailStatus === "error" && (
                <p className="text-center text-xs text-red-600">
                  L'envoi a échoué. Veuillez réessayer dans un instant.
                </p>
              )}
            </form>
          )}
        </Reveal>
      </Container>
    </div>
  );
}
