import nodemailer from "nodemailer";

function trimmed(value) {
  return String(value ?? "").trim();
}

function appPassword(value) {
  return trimmed(value).replace(/\s+/g, "");
}

export function getMailConfig() {
  const smtpHost = trimmed(process.env.SMTP_HOST);
  if (smtpHost) {
    const user = trimmed(process.env.SMTP_USER);
    const pass = appPassword(process.env.SMTP_PASS);
    if (!user || !pass) {
      throw new Error(
        "SMTP_HOST is set but SMTP_USER / SMTP_PASS are missing.",
      );
    }
    return {
      kind: "smtp",
      recipient:
        trimmed(process.env.QUOTE_RECIPIENT_EMAIL) || user,
      from: user,
      transport: {
        host: smtpHost,
        port: Number(process.env.SMTP_PORT ?? 465),
        secure: process.env.SMTP_SECURE !== "false",
        auth: { user, pass },
      },
    };
  }

  const user = trimmed(process.env.GMAIL_USER);
  const pass = appPassword(process.env.GMAIL_PASS);
  if (!user || !pass) {
    throw new Error(
      "GMAIL_USER and GMAIL_PASS are required (use a Google app password, not the account password).",
    );
  }

  return {
    kind: "gmail",
    recipient: trimmed(process.env.QUOTE_RECIPIENT_EMAIL) || user,
    from: user,
    transport: {
      service: process.env.MAIL_SERVICE_PROVIDER ?? "gmail",
      auth: { user, pass },
    },
  };
}

export function createTransport(config = getMailConfig()) {
  return nodemailer.createTransport(config.transport);
}

export async function verifyMailTransport() {
  const transporter = createTransport();
  await transporter.verify();
}

export async function sendEmail(mailOptions) {
  const config = getMailConfig();
  const transporter = createTransport(config);
  return transporter.sendMail({ from: config.from, ...mailOptions });
}
