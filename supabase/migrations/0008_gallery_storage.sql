-- 0008 Gallery storage bucket, policies and starter categories.
-- Photos are converted to WebP in the admin browser and uploaded to the
-- Supabase Storage bucket "gallery" (committee chose Vercel + Supabase Free
-- instead of Cloudflare R2; Drive originals come later via the same keys).
-- Object keys look like: {album_id}/{image_id}-display.webp and
-- {album_id}/{image_id}-thumb.webp, stored in thumbnail_r2_key /
-- display_r2_key. Draft photos use unguessable UUID keys; public pages only
-- ever query rows with status = 'published' in a published album.

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

-- Public visitors may read published objects by URL; only signed-in admins
-- (no public sign-up exists) may write. The app's server actions additionally
-- check the admin role before uploading.
drop policy if exists gallery_public_read on storage.objects;
create policy gallery_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists gallery_admin_insert on storage.objects;
create policy gallery_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery');

drop policy if exists gallery_admin_update on storage.objects;
create policy gallery_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'gallery')
  with check (bucket_id = 'gallery');

drop policy if exists gallery_admin_delete on storage.objects;
create policy gallery_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery');

-- Starter categories (Super Admins can add more from the dashboard).
insert into public.gallery_categories (slug, name_te, name_en, display_order, status)
values
  ('daily-pooja', 'దైనందిన పూజలు', 'Daily Poojas', 1, 'published'),
  ('festivals', 'పండుగలు', 'Festivals', 2, 'published'),
  ('temple', 'దేవాలయం', 'Temple', 3, 'published'),
  ('events', 'కార్యక్రమాలు', 'Events', 4, 'published')
on conflict do nothing;
