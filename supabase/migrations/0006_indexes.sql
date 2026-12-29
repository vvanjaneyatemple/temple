-- 0006 Indexes for the public queries (see docs/DATABASE.md).
-- Unique slug/hash indexes are created with their tables in 0003/0004.

-- Album pages: published photos in display order (keyset pagination).
create index idx_gallery_images_album_order
  on public.gallery_images (album_id, display_order, id)
  where status = 'published' and deleted_at is null;

-- Admin approval queue.
create index idx_gallery_images_status_created
  on public.gallery_images (status, created_at desc)
  where deleted_at is null;

-- Album filters.
create index idx_gallery_albums_category_year
  on public.gallery_albums (category_id, year desc)
  where deleted_at is null;
create index idx_gallery_albums_festival
  on public.gallery_albums (festival_id)
  where festival_id is not null and deleted_at is null;
create index idx_gallery_albums_event
  on public.gallery_albums (event_id)
  where event_id is not null and deleted_at is null;

-- Home page announcements and upcoming lists.
create index idx_announcements_status_dates
  on public.announcements (status, start_date, end_date)
  where deleted_at is null;
create index idx_festival_occurrences_start
  on public.festival_occurrences (start_date)
  where status = 'published' and deleted_at is null;
create index idx_events_starts_at
  on public.events (starts_at)
  where status = 'published' and deleted_at is null;

-- Audit history lookup.
create index idx_audit_logs_entity
  on public.audit_logs (entity_type, entity_id, created_at desc);
create index idx_audit_logs_admin_created
  on public.audit_logs (admin_user_id, created_at desc);

-- Event media lookups.
create index idx_youtube_videos_festival_occurrence
  on public.youtube_videos (festival_occurrence_id)
  where festival_occurrence_id is not null and deleted_at is null;
create index idx_youtube_videos_event
  on public.youtube_videos (event_id)
  where event_id is not null and deleted_at is null;

-- NOTE: Telugu caption search uses ILIKE in Phase 1. PostgreSQL has no
-- built-in Telugu text-search configuration, so do not add a tsvector
-- index for Telugu. Revisit a pg_trgm GIN index only if measurements at
-- ~10,000 rows show caption search is slow (test with Telugu text first).
