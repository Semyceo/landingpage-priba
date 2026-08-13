import { useEffect } from "react";
import { absoluteUrl, SITE } from "@/lib/seo/siteConfig";
import {
  buildPageTitle,
  DESCRIPTION_MAX,
  truncateForSerp,
} from "@/lib/seo/serpText";

export interface SeoProps {
  /** Titre de la page, sans le suffixe de marque (ajouté automatiquement). */
  title: string;
  description: string;
  /** Chemin interne canonique de la page, ex. "/projets". */
  path: string;
  /** Image de partage (chemin interne ou URL absolue). */
  image?: string;
  imageAlt?: string;
  /** `website` pour les pages de navigation, `article` pour une fiche projet. */
  type?: "website" | "article";
  /** Pages sans valeur d'index (404, écrans techniques). */
  noindex?: boolean;
  /** Bloc JSON-LD sérialisé, produit par `buildGraph`. */
  jsonLd?: string;
}

const ROBOTS_INDEXABLE =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

/** Marqueur des balises de repli écrites en dur dans index.html. */
export const FALLBACK_ATTRIBUTE = "data-seo-fallback";

/**
 * Retire les balises de repli une fois que React a monté les siennes.
 *
 * index.html embarque un jeu complet de métadonnées pour les robots qui
 * n'exécutent pas JavaScript (aperçus Facebook, WhatsApp, LinkedIn). React 19
 * remonte nativement `<title>`, `<meta>` et `<link>` dans le `<head>` mais ne
 * sait pas qu'elles font doublon : sans ce nettoyage, la page publierait deux
 * `<link rel="canonical">` — exactement le signal contradictoire que l'audit
 * technique cherche à éliminer. Le nettoyage a lieu après le rendu : si le JS
 * échoue, le repli reste en place.
 */
function useFallbackCleanup() {
  useEffect(() => {
    document
      .querySelectorAll(`head [${FALLBACK_ATTRIBUTE}]`)
      .forEach((node) => node.remove());
  }, []);
}

/** Métadonnées SEO d'une page. */
export function Seo({
  title,
  description,
  path,
  image = SITE.ogImage,
  imageAlt = SITE.legalName,
  type = "website",
  noindex = false,
  jsonLd,
}: SeoProps) {
  useFallbackCleanup();

  const isHome = path === "/";
  const pageTitle = buildPageTitle(title, isHome);
  const pageDescription = truncateForSerp(description, DESCRIPTION_MAX);
  const canonical = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  // Les dimensions ne sont connues que pour la carte générée par nos soins ;
  // une couverture de projet vient de Supabase et n'est pas mesurée ici.
  const hasKnownImageSize = image === SITE.ogImage;

  return (
    <>
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <meta name="robots" content={noindex ? "noindex, follow" : ROBOTS_INDEXABLE} />
      {/* Une page en `noindex` n'a pas d'URL canonique à désigner : l'hébergement
          statique sert le 404 sous n'importe quelle URL. */}
      {!noindex && <link rel="canonical" href={canonical} />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE.legalName} />
      <meta property="og:locale" content={SITE.locale} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={imageAlt} />
      {hasKnownImageSize && (
        <meta property="og:image:width" content={String(SITE.ogImageWidth)} />
      )}
      {hasKnownImageSize && (
        <meta property="og:image:height" content={String(SITE.ogImageHeight)} />
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {/* React ne remonte pas les scripts en ligne : le JSON-LD est rendu en
          place. Google lit les données structurées où qu'elles se trouvent dans
          le document, `<body>` compris. */}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      )}
    </>
  );
}
