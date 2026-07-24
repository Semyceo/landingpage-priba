-- PRIBA public showcase (landing page + admin CMS)
-- Applied to the existing CRM_PRIBA_HBA Supabase project (brtdxwwxomrhtrbjnocs).
-- This migration is purely additive: it never alters existing ERP tables,
-- policies or storage buckets used by the internal application.
--
-- It introduces:
--   1. Three new CMS tables (priba_site_projects / priba_site_media / priba_site_settings)
--      used by the public site and the hidden admin to store marketing content,
--      media metadata and virtual tours.
--   2. Four curated read-only views that expose only the public-safe columns of
--      the existing immobilier catalog (immeubles / appartements / places_parking /
--      celliers), scoped to entreprise = 'priba' and to published projects only.
--   3. A dedicated public storage bucket (priba-site-media) for marketing photos,
--      plans and 360 panoramas, writable only by authenticated PRIBA staff.
--
-- Access model:
--   - anon + authenticated: read-only access to the views and to published CMS rows.
--   - authenticated PRIBA staff (public.user_can_access_entreprise('priba')): full
--     read/write access to the CMS tables and to the priba-site-media bucket.
--   - No new Supabase Auth users are created: PRIBA staff sign in with the same
--     credentials already used for the internal ERP.

-- ---------------------------------------------------------------------------
-- 1. CMS tables
-- ---------------------------------------------------------------------------

create table public.priba_site_projects (
  id uuid primary key default gen_random_uuid(),
  immeuble_id uuid not null references public.immeubles (id) on delete cascade,
  slug text not null,
  headline text not null default '',
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  constraint priba_site_projects_immeuble_unique unique (immeuble_id),
  constraint priba_site_projects_slug_unique unique (slug),
  constraint priba_site_projects_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

comment on table public.priba_site_projects is
  'Marketing content published on the public PRIBA showcase site, one row per immeuble.';

create table public.priba_site_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.priba_site_projects (id) on delete cascade,
  kind text not null check (kind in ('photo', 'plan', 'virtual_tour')),
  category text,
  unit_type text,
  storage_path text,
  external_url text,
  tour_type text check (tour_type in ('panorama', 'embed')),
  alt_text text not null default '',
  caption text,
  is_cover boolean not null default false,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  constraint priba_site_media_source_check check (
    (
      kind in ('photo', 'plan')
      and storage_path is not null
      and external_url is null
    )
    or (
      kind = 'virtual_tour'
      and tour_type is not null
      and (
        (tour_type = 'panorama' and storage_path is not null)
        or (tour_type = 'embed' and external_url is not null)
      )
    )
  )
);

comment on table public.priba_site_media is
  'Photos, floor plans and virtual tours attached to a priba_site_projects entry.';

create index priba_site_media_project_id_idx on public.priba_site_media (project_id);

create table public.priba_site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

comment on table public.priba_site_settings is
  'Key/value site-wide marketing settings (hero copy, company story, stats, contact info).';

-- ---------------------------------------------------------------------------
-- 2. updated_at triggers (reuse the existing generic trigger function)
-- ---------------------------------------------------------------------------

create trigger set_priba_site_projects_updated_at
before update on public.priba_site_projects
for each row execute function public.update_updated_at_column();

create trigger set_priba_site_media_updated_at
before update on public.priba_site_media
for each row execute function public.update_updated_at_column();

create trigger set_priba_site_settings_updated_at
before update on public.priba_site_settings
for each row execute function public.update_updated_at_column();

-- ---------------------------------------------------------------------------
-- 3. Row Level Security for the CMS tables
-- ---------------------------------------------------------------------------

alter table public.priba_site_projects enable row level security;
alter table public.priba_site_media enable row level security;
alter table public.priba_site_settings enable row level security;

create policy "Public can view published projects"
on public.priba_site_projects for select
to anon, authenticated
using (
  is_published = true
  or public.user_can_access_entreprise('priba')
);

create policy "PRIBA staff can manage projects"
on public.priba_site_projects for all
to authenticated
using (public.user_can_access_entreprise('priba'))
with check (
  public.user_can_access_entreprise('priba')
  and exists (
    select 1 from public.immeubles im
    where im.id = immeuble_id and im.entreprise = 'priba'
  )
);

create policy "Public can view published media"
on public.priba_site_media for select
to anon, authenticated
using (
  is_published = true
  or public.user_can_access_entreprise('priba')
);

create policy "PRIBA staff can manage media"
on public.priba_site_media for all
to authenticated
using (public.user_can_access_entreprise('priba'))
with check (public.user_can_access_entreprise('priba'));

create policy "Public can view site settings"
on public.priba_site_settings for select
to anon, authenticated
using (true);

create policy "PRIBA staff can manage site settings"
on public.priba_site_settings for insert
to authenticated
with check (public.user_can_access_entreprise('priba'));

create policy "PRIBA staff can update site settings"
on public.priba_site_settings for update
to authenticated
using (public.user_can_access_entreprise('priba'))
with check (public.user_can_access_entreprise('priba'));

create policy "PRIBA staff can delete site settings"
on public.priba_site_settings for delete
to authenticated
using (public.user_can_access_entreprise('priba'));

-- ---------------------------------------------------------------------------
-- 4. Curated public read views of the immobilier catalog
--    (deliberately bypass the ERP RLS: they expose a hand-picked column list,
--    joined to published priba_site_projects rows, and are the only way the
--    public site is allowed to read immeubles/appartements/places_parking/celliers)
-- ---------------------------------------------------------------------------

create view public.priba_site_catalog_immeubles as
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
  sp.display_order
from public.immeubles i
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_immeubles is
  'Public-safe projection of immeubles for the PRIBA showcase site (published only).';

create view public.priba_site_catalog_appartements as
select
  a.id,
  a.immeuble_id,
  a.reference,
  a.bloc,
  a.etage,
  a.surface,
  a.type_appartement,
  a.orientation,
  a.prix_vente_ttc,
  a.statut
from public.appartements a
join public.immeubles i on i.id = a.immeuble_id
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_appartements is
  'Public-safe projection of appartements for the PRIBA showcase site (published only).';

create view public.priba_site_catalog_places_parking as
select
  p.id,
  p.immeuble_id,
  p.reference,
  p.bloc,
  p.prix_vente,
  p.statut
from public.places_parking p
join public.immeubles i on i.id = p.immeuble_id
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_places_parking is
  'Public-safe projection of places_parking for the PRIBA showcase site (published only).';

create view public.priba_site_catalog_celliers as
select
  c.id,
  c.immeuble_id,
  c.reference,
  c.bloc,
  c.surface,
  c.prix_vente_ttc,
  c.statut
from public.celliers c
join public.immeubles i on i.id = c.immeuble_id
join public.priba_site_projects sp on sp.immeuble_id = i.id
where i.entreprise = 'priba'
  and sp.is_published = true;

comment on view public.priba_site_catalog_celliers is
  'Public-safe projection of celliers for the PRIBA showcase site (published only).';

grant select on public.priba_site_catalog_immeubles to anon, authenticated;
grant select on public.priba_site_catalog_appartements to anon, authenticated;
grant select on public.priba_site_catalog_places_parking to anon, authenticated;
grant select on public.priba_site_catalog_celliers to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Dedicated storage bucket for marketing media
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'priba-site-media',
  'priba-site-media',
  true,
  15728640, -- 15 MB
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

create policy "Public can view priba site media"
on storage.objects for select
to public
using (bucket_id = 'priba-site-media');

create policy "PRIBA staff can upload site media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'priba-site-media'
  and public.user_can_access_entreprise('priba')
);

create policy "PRIBA staff can update site media"
on storage.objects for update
to authenticated
using (
  bucket_id = 'priba-site-media'
  and public.user_can_access_entreprise('priba')
)
with check (
  bucket_id = 'priba-site-media'
  and public.user_can_access_entreprise('priba')
);

create policy "PRIBA staff can delete site media"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'priba-site-media'
  and public.user_can_access_entreprise('priba')
);

-- ---------------------------------------------------------------------------
-- 6. Seed default site settings so the admin has sensible starting content
-- ---------------------------------------------------------------------------

insert into public.priba_site_settings (key, value) values
  ('hero', '{
    "eyebrow": "Depuis 1989 — Plus de 30 ans d''excellence",
    "title_line_1": "Votre résidence",
    "title_line_2": "d''exception en Tunisie",
    "subtitle": "PRIBA vous accompagne dans l''acquisition de votre demeure de rêve. Des résidences haut standing alliant luxe, confort et design captivant."
  }'::jsonb),
  ('company_story', '{
    "title": "Notre histoire",
    "body": "Entreprise familiale fondée depuis 1989, la Promotion Immobilière Ben Ayed « PRIBA » est votre prestataire de choix pour l''acquisition de votre demeure de rêve. Nous choisissons pour vous les meilleurs emplacements ainsi qu''un équipement de qualité et un service irréprochable digne de nos 30 ans d''expérience."
  }'::jsonb),
  ('stats', '[
    {"label": "Années d''expérience", "value": "30+"},
    {"label": "Résidences livrées", "value": "15+"},
    {"label": "Appartements réalisés", "value": "500+"},
    {"label": "Clients satisfaits", "value": "1000+"}
  ]'::jsonb),
  ('contact', '{
    "phone": "29 214 560",
    "email": "contact@priba.tn",
    "address": "Tunis, Tunisie"
  }'::jsonb)
on conflict (key) do nothing;
