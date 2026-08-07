-- Ajoute une configuration de filtres visiteurs par projet (prix, étage,
-- type, tri surface) et fait en sorte que le prix ne soit jamais transmis
-- par l'API quand il est désactivé pour un projet (pas seulement caché en UI).

-- showPrice est à false par défaut : les prix sont masqués côté visiteurs tant
-- qu'un membre de PRIBA ne les active pas explicitement sur la fiche projet.
alter table public.priba_site_projects
  add column if not exists filters_config jsonb not null default '{
    "showPrice": false,
    "floorFilter": true,
    "typeFilter": true,
    "surfaceSort": true
  }'::jsonb;

comment on column public.priba_site_projects.filters_config is
  'Filtres visiteurs activables sur la fiche projet : showPrice, floorFilter, typeFilter, surfaceSort.';

create or replace view public.priba_site_catalog_immeubles as
select
  i.id as immeuble_id,
  sp.id as project_id,
  sp.slug,
  i.nom_projet,
  i.adresse,
  i.statut,
  i.nombre_blocs,
  i.nombre_etages,
  i.nombre_sous_sol,
  i.surface_batis,
  i.date_debut,
  i.date_fin_prevue,
  sp.headline,
  sp.description,
  sp.highlights,
  sp.display_order,
  coalesce(
    cover.external_url,
    'https://brtdxwwxomrhtrbjnocs.supabase.co/storage/v1/object/public/priba-site-media/' || cover.storage_path
  ) as cover_image_url,
  cover.alt_text as cover_image_alt,
  -- Nouvelle colonne ajoutée en FIN de liste : `create or replace view` exige
  -- que les colonnes préexistantes gardent nom/type/position à l'identique et
  -- n'autorise l'ajout qu'à la fin (sinon : "cannot change name of view column").
  sp.filters_config
from public.immeubles i
join public.priba_site_projects sp on sp.immeuble_id = i.id
left join lateral (
  select m.external_url, m.storage_path, m.alt_text
  from public.priba_site_media m
  where m.project_id = sp.id
    and m.kind = 'photo'
    and m.is_cover = true
    and m.is_published = true
  order by m.display_order asc
  limit 1
) cover on true
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_immeubles is
  'Public-safe projection of immeubles for the PRIBA showcase site (published only), including cover image and visitor filters config.';

create or replace view public.priba_site_catalog_appartements as
select
  a.id,
  a.immeuble_id,
  a.reference,
  a.bloc,
  a.etage,
  a.surface,
  a.type_appartement,
  a.orientation,
  case
    when coalesce((sp.filters_config->>'showPrice')::boolean, false) then a.prix_vente_ttc
    else null
  end::numeric(15,2) as prix_vente_ttc,
  a.statut
from public.appartements a
join public.immeubles i on i.id = a.immeuble_id
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_appartements is
  'Public-safe projection of appartements for the PRIBA showcase site (published only). Price is nulled out when the parent project disables showPrice.';

create or replace view public.priba_site_catalog_places_parking as
select
  p.id,
  p.immeuble_id,
  p.reference,
  p.bloc,
  case
    when coalesce((sp.filters_config->>'showPrice')::boolean, false) then p.prix_vente
    else null
  end::numeric(15,2) as prix_vente,
  p.statut
from public.places_parking p
join public.immeubles i on i.id = p.immeuble_id
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_places_parking is
  'Public-safe projection of places_parking for the PRIBA showcase site (published only). Price is nulled out when the parent project disables showPrice.';

create or replace view public.priba_site_catalog_celliers as
select
  c.id,
  c.immeuble_id,
  c.reference,
  c.bloc,
  c.surface,
  case
    when coalesce((sp.filters_config->>'showPrice')::boolean, false) then c.prix_vente_ttc
    else null
  end::numeric(15,2) as prix_vente_ttc,
  c.statut
from public.celliers c
join public.immeubles i on i.id = c.immeuble_id
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_celliers is
  'Public-safe projection of celliers for the PRIBA showcase site (published only). Price is nulled out when the parent project disables showPrice.';

grant select on public.priba_site_catalog_immeubles to anon, authenticated;
grant select on public.priba_site_catalog_appartements to anon, authenticated;
grant select on public.priba_site_catalog_places_parking to anon, authenticated;
grant select on public.priba_site_catalog_celliers to anon, authenticated;
