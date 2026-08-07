import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { useSiteSettings } from "@/features/catalog/hooks/useSiteSettings";
import { getContactSettings } from "@/features/catalog/settingsTypes";
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "@/features/catalog/contactFormValidation";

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

export function ContactPage() {
  const { settings } = useSiteSettings();
  const contact = getContactSettings(settings);

  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  function handleChange(field: keyof ContactFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      // Démonstration : aucun e-mail réel n'est envoyé.
      setIsSubmitted(true);
      setValues(EMPTY_FORM);
    }
  }

  return (
    <div className="py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <Reveal immediate>
          <SectionHeading
            titleAs="h1"
            eyebrow="Contact"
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
              {contact.email}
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
          {isSubmitted ? (
            <motion.div
              className="flex flex-col items-center gap-4 py-12 text-center"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 18,
                  delay: 0.15,
                }}
              >
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              </motion.span>
              <h2 className="font-display text-2xl text-navy">
                Merci pour votre message&nbsp;!
              </h2>
              <p className="max-w-sm text-sm text-stone">
                Un conseiller PRIBA vous recontactera très prochainement.
              </p>
              <Button variant="ghost" onClick={() => setIsSubmitted(false)}>
                Envoyer un autre message
              </Button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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

              <Button type="submit" size="lg" variant="secondary" className="w-full">
                Envoyer ma demande
              </Button>
              <p className="text-center text-xs text-stone">
                Version de démonstration — aucun e-mail n'est réellement envoyé.
              </p>
            </form>
          )}
        </Reveal>
      </Container>
    </div>
  );
}
