import { describe, expect, it } from "vitest";
import { quoteRequestEndpoint } from "./quoteRequestApi";

describe("quoteRequestEndpoint", () => {
  it("uses the Vite proxy path when no API origin is set", () => {
    expect(quoteRequestEndpoint()).toBe("/api/quote-request");
    expect(quoteRequestEndpoint("")).toBe("/api/quote-request");
  });

  it("joins a remote origin without a double slash", () => {
    expect(quoteRequestEndpoint("https://priba-quote-api.onrender.com")).toBe(
      "https://priba-quote-api.onrender.com/api/quote-request",
    );
    expect(quoteRequestEndpoint("https://priba-quote-api.onrender.com/")).toBe(
      "https://priba-quote-api.onrender.com/api/quote-request",
    );
  });
});
