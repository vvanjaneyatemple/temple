# Database design

PostgreSQL on Supabase. Design only; the migrations are written in Phase 1.

## Conventions

- Primary keys are `uuid`. Every content table has `created_at`, `updated_at` and `updated_by`.
- Content tables have `deleted_at` for soft deletion.
- Bilingual fields use `_te` and `_en`. At least one is required to save, and Telugu is required to publish.
- `content_status`: `draft`, `published`, `archived`.
- `image_status`: `draft`, `pending_review`, `published`, `rejected`.
- `upload_state`: `reserved`, `uploading`, `ready`, `failed`.

## ER diagram

```mermaid
erDiagram
  auth_users ||--|| admin_profiles : has
  admin_profiles ||--o{ audit_logs : performs
  festivals ||--o{ festival_occurrences : "occurs yearly"
  festivals |o--o{ gallery_albums : "photographed in"
  events |o--o{ gallery_albums : "photographed in"
  gallery_categories ||--o{ gallery_albums : groups
  gallery_albums ||--o{ gallery_images : contains
  gallery_images ||--|| gallery_image_sources : "admin-only data"

  admin_profiles {
    uuid id PK
    uuid auth_user_id FK "unique"
    text full_name
    text role "super_admin, content_admin"
    text status "active, disabled"
  }
  audit_logs {
    uuid id PK
    uuid admin_user_id FK
    text action
    text entity_type
    uuid entity_id
    jsonb old_values
    jsonb new_values
    timestamptz created_at
  }
  site_settings {
    uuid id PK
    text setting_key "unique with language"
    jsonb setting_value
    text language "te, en, all"
    boolean is_public
  }
  temple_pages {
    uuid id PK
    text page_slug UK
    text title_te
    text title_en
    text content_te
    text content_en
    content_status status
  }
  deities {
    uuid id PK
    text slug UK
    text name_te
    text name_en
    text description_te
    text description_en
    text image_key
    boolean is_main
    int display_order
    content_status status
  }
  pooja_schedule {
    uuid id PK
    text pooja_name_te
    text pooja_name_en
    text description_te
    text description_en
    text kind "daily, special"
    smallint_array days_of_week
    date special_date
    time start_time
    time end_time
    int display_order
    content_status status
  }
  weekly_opening_hours {
    uuid id PK
    smallint weekday "0=Sunday .. 6=Saturday, unique"
    time morning_open
    time morning_close
    time evening_open
    time evening_close
    content_status status
  }
  pooja_dates {
    uuid id PK
    uuid pooja_id FK
    date pooja_date "unique with pooja_id"
    text note_te
    text note_en
  }
  festivals {
    uuid id PK
    text slug UK
    text name_te
    text name_en
    text description_te
    text description_en
    text banner_image_key
    content_status status
  }
  festival_occurrences {
    uuid id PK
    uuid festival_id FK
    int year "unique with festival_id"
    date start_date
    date end_date
    text notes_te
    text notes_en
    content_status status
  }
  events {
    uuid id PK
    text slug UK
    text title_te
    text title_en
    text description_te
    text description_en
    timestamptz starts_at
    timestamptz ends_at
    text banner_image_key
    content_status status
  }
  announcements {
    uuid id PK
    text title_te
    text title_en
    text content_te
    text content_en
    date start_date
    date end_date
    boolean is_important
    content_status status
  }
  gallery_categories {
    uuid id PK
    text slug UK
    text name_te
    text name_en
    text description
    int display_order
    content_status status
  }
  gallery_albums {
    uuid id PK
    uuid category_id FK
    uuid festival_id FK "nullable"
    uuid event_id FK "nullable"
    uuid cover_image_id FK "nullable"
    text slug UK
    text album_name_te
    text album_name_en
    text description_te
    text description_en
    date event_date
    int year
    content_status status
  }
  gallery_images {
    uuid id PK
    uuid album_id FK
    text thumbnail_r2_key
    text display_r2_key
    text caption_te
    text caption_en
    int image_width
    int image_height
    int display_order
    image_status status
    uuid approved_by FK
    timestamptz published_at
  }
  gallery_image_sources {
    uuid image_id PK
    text original_drive_file_id
    text original_filename
    text image_hash UK
    bigint file_size
    text mime_type
    upload_state upload_state
    text last_error
    int attempts
  }
  youtube_videos {
    uuid id PK
    text youtube_video_id "video or playlist ID, unique"
    text title_te
    text title_en
    text video_type "video, playlist"
    text thumbnail_url
    uuid festival_occurrence_id FK "nullable; set for festival videos"
    uuid event_id FK "nullable; set for event videos"
    boolean is_featured
    int display_order
    content_status status
  }
  live_status {
    int id PK "single row"
    boolean is_live
    text youtube_video_id
    text override_mode "auto, on, off"
    timestamptz checked_at
  }
  donation_details {
    uuid id PK
    text upi_id
    text upi_qr_image_key
    text account_holder
    text bank_name
    text branch
    text account_number
    text ifsc
    text instructions_te
    text instructions_en
    content_status status
  }
```

`auth_users` is Supabase's `auth.users`.

## Changes from the blueprint

| Change | Reason |
|---|---|
| Added `events` | The Events module had no table |
| Split festivals into `festivals` and `festival_occurrences` | Dates change every year; descriptions do not |
| Category removed from `gallery_images` | It could contradict the album's category |
| Added `gallery_image_sources` | Keeps Drive IDs, hashes and filenames out of public reach |
| Added `live_status` | Stores the current darshan state and manual override |
| Removed `youtube_url` | It can be built from the video ID |
| Added old and new values to `audit_logs` | Needed to see what changed |
| Added `weekly_opening_hours` and `pooja_dates` | Opening hours differ by weekday; monthly poojas (Poorvabhadra, Sankatahara Chathurthi) need actual panchangam dates entered by an admin each year |
| `youtube_videos` links to a festival occurrence or event | Each event can show its own photos (via linked albums) and its own videos, added later |

## Indexes

| Index | Used by |
|---|---|
| `gallery_images (album_id, display_order, id)` where published and not deleted | Album pages |
| `gallery_images (status, created_at)` | Approval queue |
| `gallery_albums (category_id, year desc)`, `(festival_id)`, `(event_id)` | Filters |
| `gallery_image_sources (image_hash)` unique | Duplicate detection |
| `announcements (status, start_date, end_date)` | Home page |
| `festival_occurrences (start_date)`, `events (starts_at)` | Upcoming lists |
| `audit_logs (entity_type, entity_id, created_at desc)` | History |

Galleries use keyset pagination, 24 photos at a time.

Caption search uses `ILIKE`, which works for Telugu. A sequential scan should be fine at around 10,000 rows; add a `pg_trgm` index only if measurements call for it, after testing it with Telugu text.

## Row Level Security

RLS is enabled on every table. Helper functions `is_admin()`, `is_super_admin()` and `has_mfa()` live in a private schema.

| Table | Public | Content Admin | Super Admin |
|---|---|---|---|
| Announcements, events, videos | Read published | Full, including publish | Full |
| Albums | Read published | Create and edit; no publish | Full |
| Photos | Read published, in a published album | Upload, edit own drafts, submit | Full, including approval |
| Image sources | None | Read and create | Full |
| Temple pages, deities, poojas, festivals, categories | Read published | Read | Full |
| Site settings | Read where `is_public` | Read | Full |
| Live status | Read | Set override | Full |
| Donation details | Read published | Read | Full, **MFA required** |
| Admin profiles | None | Read own | Full, **MFA required** |
| Audit logs | None | None | Read only |

- Triggers enforce the photo approval rule, so it cannot be bypassed through the API.
- Triggers write the audit log in the same transaction as the change. No role can edit or delete log entries.
- At least one active Super Admin must always remain.
- "Published" always also means not deleted. For announcements it also means within the start and end dates.

## Migration plan

| # | Migration | Contents |
|---|---|---|
| 1 | `0001_foundation` | Enums, private schema, role/MFA helpers, `updated_at` trigger |
| 2 | `0002_admin_and_audit` | `admin_profiles`, `audit_logs`, audit trigger, last-Super-Admin guard |
| 3 | `0003_site_content` | Settings, pages, deities, poojas, opening hours, `pooja_dates`, festivals, occurrences, events, announcements |
| 4 | `0004_gallery_and_media` | Categories, albums, images, sources, publish guards, videos (with festival/event links), live status, donations |
| 5 | `0005_rls_policies` | RLS enabled on all tables, grants and policies |
| 6 | `0006_indexes` | Indexes above |

RLS is enabled for every table in `0005_rls_policies`, and no grants exist before that migration, so nothing is reachable in between.

- Migrations only go forward, and are applied by CI. No manual schema changes in the dashboard.
- `seed.sql` contains clearly labelled sample content for development only.
- The first Super Admin is created by a documented one-time step, not in a migration.
- RLS tests run in CI as visitor, Content Admin, Super Admin without MFA, and Super Admin with MFA.
