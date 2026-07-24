-- Relaxes priba_site_media so that photos/plans can be either an uploaded
-- Storage object (storage_path) OR an external URL (external_url), while a
-- virtual_tour keeps its existing tour_type-based validation. This lets the
-- demo dataset reference bundled static assets without requiring Storage
-- write access, while the real admin upload flow (Storage bucket) keeps
-- working unchanged.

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
      and tour_type is not null
      and (
        (tour_type = 'panorama' and storage_path is not null and external_url is null)
        or (tour_type = 'embed' and external_url is not null and storage_path is null)
      )
    )
  );
