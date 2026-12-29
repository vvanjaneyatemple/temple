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
