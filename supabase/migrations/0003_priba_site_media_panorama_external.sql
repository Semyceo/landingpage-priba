-- Allows a 'panorama' virtual tour to reference either an uploaded Storage
-- object (storage_path) or an external/bundled URL (external_url), matching
-- the flexibility already granted to photos and plans. 'embed' tours keep
-- requiring an external_url only.

alter table public.priba_site_media
  drop constraint priba_site_media_source_check;

alter table public.priba_site_media
  add constraint priba_site_media_source_check check (
    (
      kind in ('photo', 'plan')
      and (
        (storage_path is not null and external_url is null)
        or (storage_path is null and external_url is not null)
      )
    )
    or (
      kind = 'virtual_tour'
      and (
        (tour_type = 'panorama' and (storage_path is not null) <> (external_url is not null))
        or (tour_type = 'embed' and external_url is not null and storage_path is null)
      )
    )
  );
