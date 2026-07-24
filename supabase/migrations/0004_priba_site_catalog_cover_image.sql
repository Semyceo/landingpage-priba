-- Adds a precomputed cover image (URL + alt text) to the public catalog view
-- so the showcase site and admin dashboard can render project cards without
-- an extra round-trip per project.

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
  cover.alt_text as cover_image_alt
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
  'Public-safe projection of immeubles for the PRIBA showcase site (published only), including a precomputed cover image.';

grant select on public.priba_site_catalog_immeubles to anon, authenticated;
