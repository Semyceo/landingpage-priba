-- Homepage CMS content: extra JSON keys for the public landing page editor.
-- Additive data only — no schema change. Existing hero / company_story / stats
-- copy is preserved; missing image and CTA fields are filled with the current
-- hardcoded defaults so the site keeps the demo photos until staff uploads.

update public.priba_site_settings
set value = '{
  "cta_primary": "Découvrir nos projets",
  "cta_secondary": "Nous contacter",
  "image": {
    "storage_path": null,
    "external_url": "/demo-media/hedi-3/facade-hero.jpg",
    "alt": ""
  }
}'::jsonb || value
where key = 'hero';

update public.priba_site_settings
set value = '{
  "eyebrow": "Depuis 1989",
  "image": {
    "storage_path": null,
    "external_url": "/demo-media/hedi-3/lobby.jpg",
    "alt": "Hall d''entrée d''une résidence PRIBA"
  }
}'::jsonb || value
where key = 'company_story';

insert into public.priba_site_settings (key, value) values
  ('featured_projects', '{
    "eyebrow": "Nos réalisations",
    "title": "Résidences en cours de commercialisation",
    "subtitle": "Découvrez nos résidences haut standing, du studio au grand appartement familial."
  }'::jsonb),
  ('engagements', '{
    "eyebrow": "Nos engagements",
    "title": "Un savoir-faire au service de votre projet de vie",
    "items": [
      {
        "title": "30 ans d''expérience",
        "description": "Depuis 1989, PRIBA sélectionne les meilleurs emplacements et les meilleurs matériaux pour chaque résidence."
      },
      {
        "title": "Qualité maîtrisée",
        "description": "Suivi rigoureux de chantier, finitions haut de gamme et respect des délais annoncés."
      },
      {
        "title": "Accompagnement personnalisé",
        "description": "Un interlocuteur dédié du premier contact à la remise des clés, pour un parcours d''achat serein."
      }
    ]
  }'::jsonb),
  ('cta', '{
    "title": "Prêt à trouver votre résidence d''exception ?",
    "body": "Nos conseillers vous accompagnent pour choisir l''appartement, la place de parking ou le cellier qui correspond à votre projet de vie."
  }'::jsonb),
  ('seo_home', '{
    "title": "PRIBA — Promoteur immobilier en Tunisie depuis 1989",
    "description": "PRIBA conçoit et livre des résidences haut standing en Tunisie depuis 1989 : appartements, places de parking et celliers, du plan à la remise des clés."
  }'::jsonb)
on conflict (key) do nothing;
