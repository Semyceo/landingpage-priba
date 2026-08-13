/**
 * Réécrit dist/sitemap.xml après le build en y ajoutant une entrée par fiche
 * projet publiée.
 *
 * Les fiches projet vivent dans Supabase : un sitemap figé dans public/ ne peut
 * pas les connaître, et sans elles Google ne découvre les pages /projets/:slug
 * qu'en suivant les liens rendus côté client.
 *
 * Le script ne fait jamais échouer le build : si Supabase est injoignable ou si
 * les variables d'environnement manquent, le sitemap statique copié par Vite
 * reste en place.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist", "sitemap.xml");

const SITE_URL = (process.env.VITE_SITE_URL || "https://priba.tn").replace(
  /\/+$/,
  "",
);
const STATIC_PATHS = ["/", "/projets", "/contact"];

function xmlEscape(value) {
  return value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      default:
        return "&quot;";
    }
  });
}

function renderSitemap(paths) {
  const urls = paths
    .map((entry) => `  <url>\n    <loc>${xmlEscape(SITE_URL + entry)}</loc>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function fetchProjectPaths() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    // En local, on relit .env.local pour éviter d'imposer un export manuel.
    const fallback = await readEnvLocal();
    if (!fallback) return null;
    return requestSlugs(fallback.url, fallback.key);
  }
  return requestSlugs(url, key);
}

async function readEnvLocal() {
  try {
    const content = await readFile(path.join(ROOT, ".env.local"), "utf8");
    const read = (name) =>
      content.match(new RegExp(`^${name}=(.*)$`, "m"))?.[1]?.trim();
    const url = read("VITE_SUPABASE_URL");
    const key = read("VITE_SUPABASE_ANON_KEY");
    return url && key ? { url, key } : null;
  } catch {
    return null;
  }
}

async function requestSlugs(supabaseUrl, anonKey) {
  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/priba_site_catalog_immeubles?select=slug&order=display_order.asc`;
  const response = await fetch(endpoint, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  });
  if (!response.ok) {
    throw new Error(`Supabase a répondu ${response.status}`);
  }
  const rows = await response.json();
  return rows
    .map((row) => row.slug)
    .filter((slug) => typeof slug === "string" && slug.length > 0)
    .map((slug) => `/projets/${encodeURIComponent(slug)}`);
}

try {
  const projectPaths = await fetchProjectPaths();
  if (!projectPaths) {
    console.warn(
      "[sitemap] Identifiants Supabase absents — sitemap statique conservé.",
    );
  } else {
    await writeFile(OUT, renderSitemap([...STATIC_PATHS, ...projectPaths]), "utf8");
    console.log(
      `[sitemap] ${STATIC_PATHS.length + projectPaths.length} URL écrites dans dist/sitemap.xml`,
    );
  }
} catch (error) {
  console.warn(
    `[sitemap] Génération dynamique impossible (${error.message}) — sitemap statique conservé.`,
  );
}
