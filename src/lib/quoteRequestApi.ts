export function quoteRequestEndpoint(apiBase?: string) {
  if (!apiBase) return "/api/quote-request";
  return `${apiBase.replace(/\/$/, "")}/api/quote-request`;
}
