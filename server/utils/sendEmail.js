import nodemailer from "nodemailer";

function buildTransport() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 465),
      secure: process.env.SMTP_SECURE !== "false",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return nodemailer.createTransport({
    service: process.env.MAIL_SERVICE_PROVIDER ?? "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });
}

export async function sendEmail(mailOptions) {
  const transporter = buildTransport();
  const fromAddress =
    process.env.SMTP_USER ?? process.env.GMAIL_USER ?? undefined;
  return transporter.sendMail({ from: fromAddress, ...mailOptions });
}
