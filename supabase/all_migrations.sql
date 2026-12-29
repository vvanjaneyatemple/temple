-- Combined migrations (0001-0006 + seed.sql) for one-click Supabase SQL Editor execution

-- ============================================================
-- FILE: supabase\migrations\0001_foundation.sql
-- ============================================================

-- 0001 Foundation: enums, private auth helpers, updated_at trigger.
-- Design: docs/DATABASE.md

create extension if not exists pgcrypto;

create schema if not exists private;

create type public.content_status as enum ('draft', 'published', 'archived');
create type public.image_status as enum ('draft', 'pending_review', 'published', 'rejected');
create type public.upload_state as enum ('reserved', 'uploading', 'ready', 'failed');
create type public.admin_role as enum ('super_admin', 'content_admin');
create type public.admin_status as enum ('active', 'disabled');

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ============================================================
-- FILE: supabase\migrations\0002_admin_and_audit.sql
-- ============================================================

-- 0002 Admin profiles and immutable audit log.

create table public.admin_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text,
  role public.admin_role not null default 'content_admin',
  status public.admin_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- Role helpers used by RLS policies. The auth claims come from the
-- caller's session token; these functions cannot be spoofed by a client.
create or replace function private.current_admin_id()
returns uuid
language sql
stable
as $$
  select id from public.admin_profiles
  where auth_user_id = auth.uid() and status = 'active'
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.admin_profiles
    where auth_user_id = auth.uid() and status = 'active'
  )
$$;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.admin_profiles
    where auth_user_id = auth.uid()
      and status = 'active'
      and role = 'super_admin'
  )
$$;

-- Supabase marks MFA-verified sessions with aal = 'aal2' in the JWT.
create or replace function private.has_mfa()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

create or replace function private.is_super_admin_with_mfa()
returns boolean
language sql
stable
as $$
  select private.is_super_admin() and private.has_mfa()
$$;

-- There must always be at least one active Super Admin.
create or replace function public.guard_last_super_admin()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    if old.role = 'super_admin' and old.status = 'active'
       and (select count(*) from public.admin_profiles
            where role = 'super_admin' and status = 'active') <= 1 then
      raise exception 'At least one active Super Admin must remain';
    end if;
    return old;
  end if;

  if old.role = 'super_admin' and old.status = 'active'
     and (new.role <> 'super_admin' or new.status <> 'active')
     and (select count(*) from public.admin_profiles
          where role = 'super_admin' and status = 'active') <= 1 then
    raise exception 'At least one active Super Admin must remain';
  end if;
  return new;
end;
$$;

create trigger trg_admin_profiles_guard
  before update or delete on public.admin_profiles
  for each row execute function public.guard_last_super_admin();

-- Immutable audit trail. Written by trigger in the same transaction as the
-- change itself; no role gets UPDATE/DELETE policies on this table.
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.admin_profiles (id) on delete set null,
  action text not null,               -- INSERT, UPDATE or DELETE
  entity_type text not null,          -- table name
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
begin
  insert into public.audit_logs (admin_user_id, action, entity_type, entity_id, old_values, new_values)
  values (
    private.current_admin_id(),
    tg_op,
    tg_table_name,
    coalesce(new.id, old.id),
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

create trigger trg_audit_admin_profiles
  after insert or update or delete on public.admin_profiles
  for each row execute function public.write_audit_log();


-- ============================================================
-- FILE: supabase\migrations\0003_site_content.sql
-- ============================================================

-- 0003 Public site content: settings, pages, deities, poojas, calendar,
-- announcements. RLS is enabled here and tightened in 0005; policies are
-- created in 0005, so nothing is reachable until then (grants also in 0005).

-- ---------------------------------------------------------------- settings
create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null,
  setting_value jsonb not null default '{}'::jsonb,
  language text not null default 'all' check (language in ('te', 'en', 'all')),
  is_public boolean not null default false,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index uq_site_settings_key_lang
  on public.site_settings (setting_key, language) where deleted_at is null;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();
create trigger trg_audit_site_settings
  after insert or update or delete on public.site_settings
  for each row execute function public.write_audit_log();

-- ------------------------------------------------------------------- pages
create table public.temple_pages (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null,
  title_te text,
  title_en text,
  content_te text,
  content_en text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(title_te, title_en) is not null)
);
create unique index uq_temple_pages_slug
  on public.temple_pages (page_slug) where deleted_at is null;
create trigger trg_temple_pages_updated_at
  before update on public.temple_pages
  for each row execute function public.set_updated_at();
create trigger trg_audit_temple_pages
  after insert or update or delete on public.temple_pages
  for each row execute function public.write_audit_log();

-- ----------------------------------------------------------------- deities
create table public.deities (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name_te text,
  name_en text,
  description_te text,
  description_en text,
  image_key text,
  is_main boolean not null default false,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(name_te, name_en) is not null)
);
create unique index uq_deities_slug
  on public.deities (slug) where deleted_at is null;
create trigger trg_deities_updated_at
  before update on public.deities
  for each row execute function public.set_updated_at();
create trigger trg_audit_deities
  after insert or update or delete on public.deities
  for each row execute function public.write_audit_log();

------------------------------------------------------------ poojas & hours
create table public.pooja_schedule (
  id uuid primary key default gen_random_uuid(),
  pooja_name_te text,
  pooja_name_en text,
  description_te text,
  description_en text,
  kind text not null default 'daily' check (kind in ('daily', 'special')),
  days_of_week smallint[],
  special_date date,
  start_time time,
  end_time time,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(pooja_name_te, pooja_name_en) is not null),
  check (kind = 'daily' or special_date is not null),
  check (days_of_week is null or days_of_week <@ array[0,1,2,3,4,5,6]::smallint[])
);
create trigger trg_pooja_schedule_updated_at
  before update on public.pooja_schedule
  for each row execute function public.set_updated_at();
create trigger trg_audit_pooja_schedule
  after insert or update or delete on public.pooja_schedule
  for each row execute function public.write_audit_log();

-- One row per weekday (0 = Sunday .. 6 = Saturday): temple opening hours.
create table public.weekly_opening_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null unique check (weekday between 0 and 6),
  morning_open time not null,
  morning_close time not null,
  evening_open time not null,
  evening_close time not null,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (morning_open < morning_close and evening_open < evening_close)
);
create trigger trg_weekly_opening_hours_updated_at
  before update on public.weekly_opening_hours
  for each row execute function public.set_updated_at();
create trigger trg_audit_weekly_opening_hours
  after insert or update or delete on public.weekly_opening_hours
  for each row execute function public.write_audit_log();

-- Actual dates for monthly/special poojas (Poorvabhadra, Sankatahara
-- Chathurthi, ...), entered by an admin each year from the panchangam.
create table public.pooja_dates (
  id uuid primary key default gen_random_uuid(),
  pooja_id uuid not null references public.pooja_schedule (id) on delete cascade,
  pooja_date date not null,
  note_te text,
  note_en text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pooja_id, pooja_date)
);
create trigger trg_pooja_dates_updated_at
  before update on public.pooja_dates
  for each row execute function public.set_updated_at();
create trigger trg_audit_pooja_dates
  after insert or update or delete on public.pooja_dates
  for each row execute function public.write_audit_log();

-- ---------------------------------------------------------------- calendar
create table public.festivals (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name_te text,
  name_en text,
  description_te text,
  description_en text,
  banner_image_key text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(name_te, name_en) is not null)
);
create unique index uq_festivals_slug
  on public.festivals (slug) where deleted_at is null;
create trigger trg_festivals_updated_at
  before update on public.festivals
  for each row execute function public.set_updated_at();
create trigger trg_audit_festivals
  after insert or update or delete on public.festivals
  for each row execute function public.write_audit_log();

-- One row per year a festival is held; descriptions stay in festivals.
create table public.festival_occurrences (
  id uuid primary key default gen_random_uuid(),
  festival_id uuid not null references public.festivals (id) on delete cascade,
  year integer not null,
  start_date date,
  end_date date,
  notes_te text,
  notes_en text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (festival_id, year),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create trigger trg_festival_occurrences_updated_at
  before update on public.festival_occurrences
  for each row execute function public.set_updated_at();
create trigger trg_audit_festival_occurrences
  after insert or update or delete on public.festival_occurrences
  for each row execute function public.write_audit_log();

-- One-off events (special poojas, programmes) with a definite date/time.
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title_te text,
  title_en text,
  description_te text,
  description_en text,
  starts_at timestamptz,
  ends_at timestamptz,
  banner_image_key text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(title_te, title_en) is not null),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create unique index uq_events_slug
  on public.events (slug) where deleted_at is null;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();
create trigger trg_audit_events
  after insert or update or delete on public.events
  for each row execute function public.write_audit_log();

------------------------------------------------------------ announcements
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title_te text,
  title_en text,
  content_te text,
  content_en text,
  start_date date not null default current_date,
  end_date date,
  is_important boolean not null default false,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(title_te, title_en) is not null),
  check (end_date is null or end_date >= start_date)
);
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();
create trigger trg_audit_announcements
  after insert or update or delete on public.announcements
  for each row execute function public.write_audit_log();


-- ============================================================
-- FILE: supabase\migrations\0004_gallery_and_media.sql
-- ============================================================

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


-- ============================================================
-- FILE: supabase\migrations\0005_rls_policies.sql
-- ============================================================

-- 0005 Row Level Security: enable on every table, then grant + policies.
-- Public visitors only ever read published, non-deleted content.
-- Content Admins publish announcements/events/videos and prepare photos;
-- everything else (including photo approval and donations) is Super Admin.
-- Donation/admin writes additionally require an MFA-verified session.

alter table public.admin_profiles enable row level security;
alter table public.audit_logs enable row level security;
alter table public.site_settings enable row level security;
alter table public.temple_pages enable row level security;
alter table public.deities enable row level security;
alter table public.pooja_schedule enable row level security;
alter table public.weekly_opening_hours enable row level security;
alter table public.pooja_dates enable row level security;
alter table public.festivals enable row level security;
alter table public.festival_occurrences enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.gallery_images enable row level security;
alter table public.gallery_image_sources enable row level security;
alter table public.youtube_videos enable row level security;
alter table public.live_status enable row level security;
alter table public.donation_details enable row level security;

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- Original-file references must never be readable by the public.
revoke select, insert, update, delete on public.gallery_image_sources from anon;

-- ------------------------------------------------------------ site settings
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated
  using (is_public and deleted_at is null);
create policy site_settings_super_read on public.site_settings
  for select to authenticated using (private.is_super_admin());
create policy site_settings_super_write on public.site_settings
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

-- ------------------------------------------- super-admin-only content tables
-- temple_pages, deities, pooja_schedule, festivals, festival_occurrences,
-- gallery_categories: public reads published; only Super Admin writes.
create policy temple_pages_public_read on public.temple_pages
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy temple_pages_super_write on public.temple_pages
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy deities_public_read on public.deities
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy deities_super_write on public.deities
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy pooja_schedule_public_read on public.pooja_schedule
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy pooja_schedule_super_write on public.pooja_schedule
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy weekly_opening_hours_public_read on public.weekly_opening_hours
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy weekly_opening_hours_super_write on public.weekly_opening_hours
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy pooja_dates_public_read on public.pooja_dates
  for select to anon, authenticated
  using (exists (
    select 1 from public.pooja_schedule p
    where p.id = pooja_dates.pooja_id
      and p.status = 'published' and p.deleted_at is null
  ));
create policy pooja_dates_super_write on public.pooja_dates
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy festivals_public_read on public.festivals
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy festivals_super_write on public.festivals
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy festival_occurrences_public_read on public.festival_occurrences
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy festival_occurrences_super_write on public.festival_occurrences
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy gallery_categories_public_read on public.gallery_categories
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy gallery_categories_super_write on public.gallery_categories
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

-- ------------------------------------------- content-admin writable content
create policy events_public_read on public.events
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy events_admin_read on public.events
  for select to authenticated using (private.is_admin());
create policy events_admin_write on public.events
  for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy announcements_public_read on public.announcements
  for select to anon, authenticated
  using (
    status = 'published' and deleted_at is null
    and (now() at time zone 'Asia/Kolkata')::date >= start_date
    and (now() at time zone 'Asia/Kolkata')::date <= coalesce(end_date, date '9999-12-31')
  );
create policy announcements_admin_read on public.announcements
  for select to authenticated using (private.is_admin());
create policy announcements_admin_write on public.announcements
  for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy youtube_videos_public_read on public.youtube_videos
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy youtube_videos_admin_read on public.youtube_videos
  for select to authenticated using (private.is_admin());
create policy youtube_videos_admin_write on public.youtube_videos
  for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy live_status_public_read on public.live_status
  for select to anon, authenticated using (true);
create policy live_status_admin_update on public.live_status
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy live_status_super_all on public.live_status
  for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

-- ------------------------------------------------------------------ gallery
create policy gallery_albums_public_read on public.gallery_albums
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy gallery_albums_admin_read on public.gallery_albums
  for select to authenticated using (private.is_admin());
-- Publishing an album is additionally blocked by trigger for non-Super Admins.
create policy gallery_albums_admin_write on public.gallery_albums
  for insert to authenticated with check (private.is_admin());
create policy gallery_albums_admin_update on public.gallery_albums
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy gallery_albums_super_delete on public.gallery_albums
  for delete to authenticated using (private.is_super_admin());

create policy gallery_images_public_read on public.gallery_images
  for select to anon, authenticated
  using (
    status = 'published' and deleted_at is null
    and exists (
      select 1 from public.gallery_albums a
      where a.id = gallery_images.album_id
        and a.status = 'published' and a.deleted_at is null
    )
  );
create policy gallery_images_admin_read on public.gallery_images
  for select to authenticated using (private.is_admin());
create policy gallery_images_admin_write on public.gallery_images
  for insert to authenticated with check (private.is_admin());
create policy gallery_images_admin_update on public.gallery_images
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy gallery_images_super_delete on public.gallery_images
  for delete to authenticated using (private.is_super_admin());

create policy gallery_image_sources_admin_read on public.gallery_image_sources
  for select to authenticated using (private.is_admin());
create policy gallery_image_sources_admin_write on public.gallery_image_sources
  for insert to authenticated with check (private.is_admin());
create policy gallery_image_sources_admin_update on public.gallery_image_sources
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy gallery_image_sources_super_delete on public.gallery_image_sources
  for delete to authenticated using (private.is_super_admin());

-- --------------------------------------------------------------- donations
create policy donation_details_public_read on public.donation_details
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy donation_details_super_read on public.donation_details
  for select to authenticated using (private.is_super_admin());
create policy donation_details_super_mfa_write on public.donation_details
  for insert to authenticated with check (private.is_super_admin_with_mfa());
create policy donation_details_super_mfa_update on public.donation_details
  for update to authenticated
  using (private.is_super_admin_with_mfa())
  with check (private.is_super_admin_with_mfa());
create policy donation_details_super_mfa_delete on public.donation_details
  for delete to authenticated using (private.is_super_admin_with_mfa());

-- ------------------------------------------------------------- admin & audit
create policy admin_profiles_own_read on public.admin_profiles
  for select to authenticated using (auth_user_id = auth.uid());
create policy admin_profiles_super_read on public.admin_profiles
  for select to authenticated using (private.is_super_admin());
create policy admin_profiles_super_mfa_write on public.admin_profiles
  for insert to authenticated with check (private.is_super_admin_with_mfa());
create policy admin_profiles_super_mfa_update on public.admin_profiles
  for update to authenticated
  using (private.is_super_admin_with_mfa())
  with check (private.is_super_admin_with_mfa());
create policy admin_profiles_super_mfa_delete on public.admin_profiles
  for delete to authenticated using (private.is_super_admin_with_mfa());

-- Audit rows are written by trigger (security definer) and are read-only
-- for Super Admins. No insert/update/delete policy exists for anyone.
create policy audit_logs_super_read on public.audit_logs
  for select to authenticated using (private.is_super_admin());


-- ============================================================
-- FILE: supabase\migrations\0006_indexes.sql
-- ============================================================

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


-- ============================================================
-- FILE: supabase\seed.sql
-- ============================================================

-- Seed: real temple operating data supplied by the committee (29 Dec 2026).
-- Development sample announcements and other placeholder content live in the
-- app's sample-data fallback until the database is connected (Phase 2/3).

insert into public.weekly_opening_hours
  (weekday, morning_open, morning_close, evening_open, evening_close, status)
values
  (0, '06:00', '11:00', '18:00', '20:00', 'published'),  -- Sunday
  (1, '06:00', '11:00', '18:00', '20:00', 'published'),  -- Monday
  (2, '06:00', '12:30', '18:00', '20:30', 'published'),  -- Tuesday
  (3, '06:00', '11:00', '18:00', '20:00', 'published'),  -- Wednesday
  (4, '06:00', '11:00', '18:00', '20:00', 'published'),  -- Thursday
  (5, '06:00', '11:00', '18:00', '20:00', 'published'),  -- Friday
  (6, '06:00', '12:30', '18:00', '20:30', 'published')   -- Saturday
on conflict (weekday) do nothing;

insert into public.site_settings (setting_key, setting_value, language, is_public)
values
  ('contact_info', '{
     "email": "vvanjaneyatemple@gmail.com",
     "phone": "+91 94400 57817",
     "map_url": "https://share.google/ZruLhOq6pCkK8QY33",
     "youtube_url": "https://www.youtube.com/channel/UCm9pzI2_NocCtk6hXOpVi7g",
     "address": "Sri Veeranjaneya Swami Devalayam, Road No. 9/7 and 3/7, Vaidehinagar, Vanasthalipuram, Hyderabad - 500070",
     "committee": "Vaidehinagar Sri Veeranjaneya Swami Devalaya Committee",
     "regd_no": "463 / 2015"
   }'::jsonb, 'all', true)
on conflict (setting_key, language) where deleted_at is null do nothing;

