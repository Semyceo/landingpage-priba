import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { getMailConfig, sendEmail, verifyMailTransport } from "./utils/sendEmail.js";
import { quoteRequestEmail } from "./utils/mailTemplates.js";
import { parseAllowedOrigins } from "./utils/allowedOrigins.js";

const app = express();
// Trust exactly one hop (the Render/PaaS reverse proxy) so express-rate-limit
// reads the real client IP from X-Forwarded-For instead of the proxy's IP for
// every request. Using `true` here would let a client spoof X-Forwarded-For
// and bypass the rate limiter entirely, so we use the numeric hop-count form.
app.set("trust proxy", 1);
app.use(express.json());

const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGIN);
if (allowedOrigins.length === 0) {
  console.error(
    "ALLOWED_ORIGIN is not configured — refusing to start with an open CORS policy.",
  );
  process.exit(1);
}

let mailConfig;
try {
  mailConfig = getMailConfig();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

app.use(cors({ origin: allowedOrigins }));

const quoteRequestLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

const quoteRequestSchema = z.object({
  fullName: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().default(""),
  message: z.string().trim().min(10),
  residenceLabel: z.string().trim().optional().default(""),
  bloc: z.string().trim().optional().default(""),
  bienLabel: z.string().trim().optional().default(""),
});

app.post("/api/quote-request", quoteRequestLimiter, async (req, res) => {
  const parsed = quoteRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Formulaire invalide." });
  }

  try {
    await sendEmail(quoteRequestEmail(mailConfig.recipient, parsed.data));
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Failed to send quote request email:", error);
    return res.status(502).json({ error: "Envoi de l'e-mail impossible." });
  }
});

app.get("/health", (_req, res) => res.status(200).send("ok"));

const port = process.env.PORT ?? 3001;

try {
  await verifyMailTransport();
} catch (error) {
  console.error("SMTP authentication failed. Check GMAIL_PASS / SMTP credentials.", error);
  process.exit(1);
}

app.listen(port, () => {
  console.log(
    `priba-quote-api listening on port ${port} (mail → ${mailConfig.recipient})`,
  );
});
