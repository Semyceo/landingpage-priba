import type { ContactFormValues } from "./contactFormValidation";

export const PRIBA_WHATSAPP_NUMBER = "21629214560";

export function buildWhatsAppMessage(values: ContactFormValues): string {
  const lines = [
    "Bonjour PRIBA, je souhaite une demande de devis.",
    "",
    `Nom : ${values.fullName}`,
    `E-mail : ${values.email}`,
  ];

  if (values.phone.trim()) {
    lines.push(`Téléphone : ${values.phone}`);
  }
  if (values.residenceLabel.trim()) {
    lines.push(`Résidence : ${values.residenceLabel}`);
  }
  if (values.bloc.trim()) {
    lines.push(`Bloc : ${values.bloc}`);
  }
  if (values.bienLabel.trim()) {
    lines.push(`Bien souhaité : ${values.bienLabel}`);
  }

  lines.push("", "Message :", values.message);

  return lines.join("\n");
}

export function buildWhatsAppUrl(values: ContactFormValues): string {
  return `https://wa.me/${PRIBA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildWhatsAppMessage(values),
  )}`;
}
