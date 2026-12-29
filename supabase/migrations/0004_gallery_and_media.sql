-- 0004 Gallery, YouTube, live status and donation details.

--------------------------------------------------------------- categories
create table public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name_te text,
  name_en text,
  description text,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(name_te, name_en) is not null)
);
create unique index uq_gallery_categories_slug
  on public.gallery_categories (slug) where deleted_at is null;
create trigger trg_gallery_categories_updated_at
  before update on public.gallery_categories
  for each row execute function public.set_updated_at();
create trigger trg_audit_gallery_categories
  after insert or update or delete on public.gallery_categories
  for each row execute function public.write_audit_log();

------------------------------------------------------------------- albums
-- An album may belong to a festival occurrence's festival or to a one-off
-- event, so each event/festival can carry its own photos (added later).
create table public.gallery_albums (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.gallery_categories (id) on delete restrict,
  festival_id uuid references public.festivals (id) on delete set null,
  event_id uuid references public.events (id) on delete set null,
  cover_image_id uuid,
  slug text not null,
  album_name_te text,
  album_name_en text,
  description_te text,
  description_en text,
  event_date date,
  year integer,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(album_name_te, album_name_en) is not null)
);
create unique index uq_gallery_albums_slug
  on public.gallery_albums (slug) where deleted_at is null;
create trigger trg_gallery_albums_updated_at
  before update on public.gallery_albums
  for each row execute function public.set_updated_at();
create trigger trg_audit_gallery_albums
  after insert or update or delete on public.gallery_albums
  for each row execute function public.write_audit_log();

-- Only a Super Admin may publish an album (enforced in the database, so it
-- cannot be bypassed through the API).
create or replace function public.guard_album_publish()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and not private.is_super_admin() then
    raise exception 'Only a Super Admin can publish an album';
  end if;
  return new;
end;
$$;
create trigger trg_gallery_albums_guard_publish
  before insert or update of status on public.gallery_albums
  for each row execute function public.guard_album_publish();

------------------------------------------------------------------- images
create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.gallery_albums (id) on delete cascade,
  thumbnail_r2_key text,
  display_r2_key text,
  caption_te text,
  caption_en text,
  image_width integer check (image_width is null or image_width > 0),
  image_height integer check (image_height is null or image_height > 0),
  display_order integer not null default 0,
  status public.image_status not null default 'draft',
  approved_by uuid references public.admin_profiles (id) on delete set null,
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create trigger trg_gallery_images_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();
create trigger trg_audit_gallery_images
  after insert or update or delete on public.gallery_images
  for each row execute function public.write_audit_log();

-- Photo approval: Content Admins upload and submit; only a Super Admin can
-- set status = 'published'. Stamps approved_by / published_at automatically.
create or replace function public.guard_image_publish()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' then
    if not private.is_super_admin() then
      raise exception 'Only a Super Admin can publish a photograph';
    end if;
    new.approved_by := private.current_admin_id();
    if new.published_at is null then
      new.published_at = now();
    end if;
  end if;
  return new;
end;
$$;
create trigger trg_gallery_images_guard_publish
  before insert or update of status on public.gallery_images
  for each row execute function public.guard_image_publish();

alter table public.gallery_albums
  add constraint fk_gallery_albums_cover_image
  foreign key (cover_image_id) references public.gallery_images (id) on delete set null;

-- Admin-only original-file data (Google Drive). Kept apart from the public
-- gallery_images rows so Drive IDs, hashes and filenames are never public.
create table public.gallery_image_sources (
  image_id uuid primary key references public.gallery_images (id) on delete cascade,
  original_drive_file_id text,
  original_filename text,
  image_hash text unique check (image_hash is null or char_length(image_hash) = 64),
  file_size bigint,
  mime_type text,
  upload_state public.upload_state not null default 'reserved',
  last_error text,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (mime_type is null or mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'))
);
create trigger trg_gallery_image_sources_updated_at
  before update on public.gallery_image_sources
  for each row execute function public.set_updated_at();
create trigger trg_audit_gallery_image_sources
  after insert or update or delete on public.gallery_image_sources
  for each row execute function public.write_audit_log();

------------------------------------------------------------------- videos
-- YouTube only: video IDs and metadata. A video optionally links to a
-- festival occurrence or an event so each event page shows its own videos.
create table public.youtube_videos (
  id uuid primary key default gen_random_uuid(),
  youtube_video_id text not null unique,
  title_te text,
  title_en text,
  video_type text not null default 'video' check (video_type in ('video', 'playlist')),
  thumbnail_url text,
  festival_occurrence_id uuid references public.festival_occurrences (id) on delete set null,
  event_id uuid references public.events (id) on delete set null,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (video_type = 'playlist' or char_length(youtube_video_id) = 11)
);
create trigger trg_youtube_videos_updated_at
  before update on public.youtube_videos
  for each row execute function public.set_updated_at();
create trigger trg_audit_youtube_videos
  after insert or update or delete on public.youtube_videos
  for each row execute function public.write_audit_log();

-- Single-row live darshan state, maintained by the cron Worker.
create table public.live_status (
  id integer primary key check (id = 1),
  is_live boolean not null default false,
  youtube_video_id text,
  override_mode text not null default 'auto' check (override_mode in ('auto', 'on', 'off')),
  checked_at timestamptz,
  updated_at timestamptz not null default now()
);
insert into public.live_status (id, is_live, override_mode) values (1, false, 'auto');
create trigger trg_live_status_updated_at
  before update on public.live_status
  for each row execute function public.set_updated_at();
create trigger trg_audit_live_status
  after insert or update or delete on public.live_status
  for each row execute function public.write_audit_log();

---------------------------------------------------------------- donations
create table public.donation_details (
  id uuid primary key default gen_random_uuid(),
  upi_id text,
  upi_qr_image_key text,
  account_holder text,
  bank_name text,
  branch text,
  account_number text,
  ifsc text,
  instructions_te text,
  instructions_en text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_donation_details_updated_at
  before update on public.donation_details
  for each row execute function public.set_updated_at();
create trigger trg_audit_donation_details
  after insert or update or delete on public.donation_details
  for each row execute function public.write_audit_log();
