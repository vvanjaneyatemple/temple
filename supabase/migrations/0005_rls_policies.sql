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
