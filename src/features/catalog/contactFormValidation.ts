export interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  message: string;
  residenceSlug: string;
  residenceLabel: string;
  bloc: string;
  bienLabel: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(
  values: ContactFormValues,
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Merci d'indiquer votre nom complet.";
  }

  if (!values.email.trim()) {
    errors.email = "Merci d'indiquer votre adresse e-mail.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Adresse e-mail invalide.";
  }

  if (!values.message.trim()) {
    errors.message = "Merci de décrire votre demande.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Votre message doit contenir au moins 10 caractères.";
  }

  return errors;
}
