# SEO & identité de marque — site vitrine PRIBA

## 1. À faire avant la mise en ligne

**Définir `VITE_SITE_URL` sur l'environnement de production.** Cette variable
alimente les balises `canonical`, Open Graph, le JSON-LD et le sitemap. Sans
elle, tout pointe vers la valeur par défaut `https://priba.tn` (voir
`src/lib/seo/siteConfig.ts`) : si le site est publié sous un autre domaine, les
canonicals désignent alors des URL qui n'existent pas, ce que Google traite
comme un signal fort de duplication.

Les autres valeurs codées en dur à revoir si le domaine change :
`index.html` (métadonnées de repli + JSON-LD statique), `public/robots.txt`
(ligne `Sitemap:`) et `public/sitemap.xml`.

Une fois en ligne : déclarer le site dans la Search Console et y soumettre
`/sitemap.xml`.

## 2. Comment les métadonnées sont produites

Le site est une SPA servie en statique : il n'y a pas de rendu serveur.
La chaîne se joue donc en deux temps.

1. **`index.html`** embarque un jeu complet de métadonnées (titre, description,
   robots, canonical, Open Graph, Twitter) marquées `data-seo-fallback`, plus
   un bloc JSON-LD décrivant l'organisation PRIBA. C'est ce que voient les
   robots qui n'exécutent pas JavaScript — en particulier les générateurs
   d'aperçus de Facebook, WhatsApp et LinkedIn.
2. **`<Seo>`** (`src/components/seo/Seo.tsx`) publie les métadonnées de la page
   courante. React 19 remonte nativement `<title>`, `<meta>` et `<link>` dans le
   `<head>`, sans savoir qu'elles font doublon avec le repli : le composant
   supprime donc les balises `data-seo-fallback` après son montage. Sans ce
   nettoyage la page publierait deux `<link rel="canonical">`.

> `react-helmet-async` a été retiré : sous React 19 sa v3 n'est plus qu'un
> passe-plat vers le hoisting natif, elle ne dédoublonnait donc rien et ne
> relayait pas les balises `<script>`.

Chaque page publique monte un `<Seo>` ; `/login` et la page 404 sont en
`noindex` et, dans ce cas, aucun canonical n'est émis (l'hébergement statique
sert le 404 sous n'importe quelle URL, un canonical y serait contradictoire).

## 3. Données structurées

Un seul bloc `@graph` par page, assemblé par `src/lib/seo/structuredData.ts` :

| Page | Nœuds JSON-LD |
| --- | --- |
| Accueil | `Organization` + `RealEstateAgent`, `WebSite`, `ItemList` des projets mis en avant |
| `/projets` | `BreadcrumbList`, `ItemList` du catalogue |
| `/projets/:slug` | `BreadcrumbList`, `ApartmentComplex` (surface, étages, prestations) |
| `/contact` | `BreadcrumbList`, `ContactPage` + `ContactPoint` |

L'entité PRIBA porte un `@id` stable (`<site>/#organization`) : toutes les pages
la référencent au lieu d'en redéclarer une copie, ce qui évite de créer
plusieurs entités concurrentes aux yeux de Google.

Les propriétés vides sont retirées avant sérialisation : mieux vaut une
propriété absente qu'une propriété vide. Les chevrons sont échappés pour qu'un
texte issu de Supabase ne puisse pas refermer la balise `<script>`.

## 4. robots.txt et sitemap

- `public/robots.txt` bloque `/admin` et `/login`, autorise explicitement les
  moteurs de réponse (Google-Extended, GPTBot, ClaudeBot, PerplexityBot,
  OAI-SearchBot, Applebot-Extended) — une source de visibilité pour un
  promoteur — et écarte Bytespider, très agressif et sans retour en trafic.
- `public/sitemap.xml` est un repli statique limité aux pages fixes.
  `scripts/generate-sitemap.mjs`, exécuté en fin de `npm run build`, le réécrit
  dans `dist/` en y ajoutant une entrée par fiche projet publiée dans Supabase.
  Le script n'échoue jamais le build : sans identifiants Supabase, le repli
  statique est conservé.

## 5. Assets de marque

Tous générés à partir du fichier vectoriel d'origine (`logo validé.ai`), donc
sans perte :

| Fichier | Usage |
| --- | --- |
| `logo-priba.svg` | Logo complet, fonds clairs (navbar) |
| `logo-priba-inverse.svg` | Logo complet, fonds sombres (footer) |
| `logo-priba.png` | Repli matriciel 1200 px, `logo` du JSON-LD |
| `favicon.svg` | Emblème carré ; suit le thème clair/sombre du navigateur |
| `favicon.ico` | Repli 16/32/48 px attendu par les crawlers |
| `favicon-96.png`, `icon-192.png`, `icon-512.png` | Icônes PWA |
| `icon-maskable-512.png` | Icône masquable (zone de sécurité 80 %) |
| `apple-touch-icon.png` | iOS, fond ivoire opaque |
| `og-image.png` | Carte de partage 1200×630 |

Le dégradé du toit provient d'un `sh` PDF avec masque de transparence : il est
reconstruit en `<linearGradient>` dans les SVG. Un export SVG générique le perd.

## 6. Performance

Les visuels de `public/demo-media` ont été réencodés (1920 px, JPEG progressif
qualité 80) : **40 Mo → 5,1 Mo**, dont l'image LCP de l'accueil passée de 3,5 Mo
à 472 Ko. Le back-office et l'écran de connexion sont chargés à la demande
(`React.lazy`), ils ne pèsent plus sur le bundle des visiteurs.

## 7. Limites connues et suites possibles

- **Rendu client.** Googlebot et Bingbot exécutent JavaScript et voient donc les
  métadonnées par page ; les autres robots ne voient que le repli de
  `index.html`. Un pré-rendu au build (une page HTML statique par route)
  supprimerait cette dépendance — c'est le chantier suivant le plus rentable.
- **Content-Security-Policy.** Non ajoutée : elle doit lister les domaines réels
  de l'API de devis et des visites virtuelles embarquées, sous peine de casser
  le site. Les autres en-têtes de sécurité (HSTS, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) sont en
  place dans `render.yaml`.
- **Poids du JavaScript.** ~130 Ko gzip pour le bundle visiteur. Les gains
  suivants passeraient par un allègement de `motion` et un chargement différé
  du client Supabase.
- **`lastmod` du sitemap.** Absent volontairement : la vue publique des projets
  n'expose pas de date de mise à jour, et Google ignore un `lastmod` inexact.
