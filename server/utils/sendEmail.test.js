import { afterEach, describe, expect, it } from "vitest";
import { getMailConfig } from "./sendEmail.js";

const KEYS = [
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASS",
  "GMAIL_USER",
  "GMAIL_PASS",
  "QUOTE_RECIPIENT_EMAIL",
];

const snapshot = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of KEYS) {
    if (snapshot[key] === undefined) delete process.env[key];
    else process.env[key] = snapshot[key];
  }
});

describe("getMailConfig", () => {
  it("requires a Gmail app password when SMTP_HOST is unset", () => {
    delete process.env.SMTP_HOST;
    process.env.GMAIL_USER = "priba.tn@gmail.com";
    delete process.env.GMAIL_PASS;
    expect(() => getMailConfig()).toThrow(/GMAIL_PASS/);
  });

  it("strips spaces from a Google app password", () => {
    delete process.env.SMTP_HOST;
    process.env.GMAIL_USER = "priba.tn@gmail.com";
    process.env.GMAIL_PASS = "abcd efgh ijkl mnop";
    process.env.QUOTE_RECIPIENT_EMAIL = "priba.tn@gmail.com";

    const config = getMailConfig();
    expect(config.kind).toBe("gmail");
    expect(config.transport.auth.pass).toBe("abcdefghijklmnop");
    expect(config.recipient).toBe("priba.tn@gmail.com");
  });
});
