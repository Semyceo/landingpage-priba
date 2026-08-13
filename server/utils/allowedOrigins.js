export function parseAllowedOrigins(raw) {
  return String(raw ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}
