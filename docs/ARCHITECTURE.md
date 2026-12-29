# Architecture

Sri Veeranjaneya Swamy Devalayam website and admin dashboard.

**Status: awaiting sign-off. No application code has been written.**

Service limits and package versions were checked on 29 Dec 2026. Items marked **[prove]** are design assumptions that must be tested before we depend on them.

Related: [DATABASE.md](DATABASE.md) (ER diagram, migrations, RLS), [CHECKLIST.md](CHECKLIST.md) (requirements and open items), [TEMPLE_DETAILS.md](TEMPLE_DETAILS.md) (supplied content).

## 0. Decisions and incompatibilities

### Agreed

| Topic | Decision |
|---|---|
| Hosting budget | Start on Workers Free; move to Workers Paid (about $5/month) if limits are hit |
| Publishing | Content Admins publish announcements and events directly; photos need Super Admin approval |
| Languages | Telugu is the default at `/te`, English at `/en` |
| Photos | All photos are uploaded through the dashboard; no archive to import |
| Payments | Display only: no gateway, no payment processing |
| Original photo storage | Google Drive, starting on the free 15 GB quota of the temple Google account; upgrade the same account later if needed (no code change) |
| Event media | Each festival occurrence and event can have its own linked photo albums and linked YouTube videos, added later from the dashboard |
| Hosting | Vercel (free, no card) instead of Cloudflare Workers — committee decision 29 Dec 2026 to skip Cloudflare billing. Image derivatives start in Supabase Storage; R2 remains an option later via the storage abstraction. Originals stay in Google Drive. |

### Problems in the original blueprint, and the resolution

| Problem | Resolution |
|---|---|
| Workers allow 128 MB memory, and 10 ms CPU per request on Free. The `sharp` image library cannot run there | Resize and convert photos in the admin's browser |
| Server rendering typically uses 10-20 ms CPU, above the Free limit | Prerender and cache public pages; measure in Phase 1 |
| Google refresh tokens expire after 7 days while the OAuth app is in "Testing" | Publish the OAuth app to "In production"; use only the `drive.file` scope |
| OpenNext does not guarantee Windows support | Develop with `next dev`; build and deploy from Linux CI |
| `proxy.ts` (Next.js 16) support in OpenNext is experimental | Use edge `middleware.ts`, limited to `/admin`, for session refresh only |
| Anything in a public R2 bucket is readable by URL, including drafts | Separate private and public buckets |
| Supabase Free pauses after 1 week of inactivity and has no backups | Scheduled job creates regular activity; automated weekly export |

## 1. Folder structure

```text
veeranjaneya/
├── .github/workflows/        ci.yml, deploy.yml, backup.yml
├── docs/
├── public/
├── scripts/
│   └── google-auth.ts        one-time Drive authorization, run locally
├── src/
│   ├── app/
│   │   ├── [locale]/         public pages, /te and /en
│   │   │   ├── about/  deities/  poojas/  festivals/  events/
│   │   │   ├── gallery/[album]/
│   │   │   └── videos/  donations/  announcements/  contact/  privacy/
│   │   ├── admin/            login, MFA and the admin modules
│   │   ├── api/admin/        upload endpoints
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/           ui/ (shadcn), public/, admin/
│   ├── features/             one folder per module:
│   │                         schema.ts, queries.ts, actions.ts
│   ├── lib/
│   │   ├── auth/             requireAdmin(), requireSuperAdmin()
│   │   ├── storage/          provider interfaces, drive.ts, r2.ts
│   │   ├── supabase/         server, browser and privileged clients
│   │   ├── i18n.ts           Telugu/English interface dictionary
│   │   └── youtube/
│   ├── workers/              browser Web Worker: hash, resize, encode
│   └── middleware.ts         /admin session refresh only
├── supabase/                 migrations/, seed.sql, tests/
├── workers/cron/             separate scheduled Worker
├── open-next.config.ts
└── wrangler.jsonc
```

UI, business logic and database access stay separate: pages call `features/*/queries.ts`, forms call `features/*/actions.ts`, and only `lib/` talks to outside services.

## 2. Technical architecture

```mermaid
flowchart LR
  V[Visitor] --> CF[Cloudflare CDN]
  CF --> W[Next.js on Workers]
  CF --> PUB[(R2 public)]
  V --> YT[YouTube player]
  A[Admin browser<br/>hash, resize, WebP] --> W
  A -- signed PUT --> PRV[(R2 private)]
  A -- resumable upload --> GD[(Google Drive originals)]
  W --> SB[(Supabase Postgres + Auth)]
  W -- create session, verify --> GD
  W -- copy on publish --> PUB
  C[Cron Worker] --> YTA[YouTube Data API]
  C --> SB
```

**Public pages** are prerendered and cached using OpenNext's R2 incremental cache, a D1 tag cache and a Durable Object queue. Saving content in the dashboard refreshes the affected pages. Home and announcements also refresh hourly, so expired notices disappear. All "today" logic uses `Asia/Kolkata`.

**Language routing** needs no middleware: `/` redirects to `/te`, every page lives under a locale, and the switcher links to the same page in the other language. Pages emit `hreflang` tags. If a translation is missing, the page shows the other language with a notice. Nothing is translated automatically.

**Admin pages** are dynamic and never cached. Every page and server action checks the user's role itself; middleware is not a security boundary.

**Provider independence:** the gallery uses two interfaces, `OriginalStore` (Drive today) and `ImageStore` (R2 today). The database holds object keys, never full URLs.

**Images** use two prebuilt sizes with `srcset`, so Cloudflare Images is not needed.

### YouTube and live darshan

- Admins paste a URL. The server extracts the 11-character ID and checks it through `videos.list`.
- The cron Worker runs every 5 minutes. It reads the channel's uploads playlist, then the live status of recent videos. At 2 quota units per run this is 576 units a day, against 10,000 allowed.
- **[prove]** Confirm an active live stream appears in the uploads playlist. If it does not, use `search.list`, which has a separate limit of 100 calls a day, less often.
- Admins get a manual override for the live section.
- Players load on click, from `youtube-nocookie.com`.
- A video can be linked to a festival occurrence or an event, so each event page shows its own videos. Its photographs come from a linked gallery album. Both are added later from the dashboard; nothing is rebuilt.

## 3. Database ER diagram and 4. Migration plan

See [DATABASE.md](DATABASE.md).

## 5. npm packages

Latest versions in the npm registry on 29 Dec 2026. Exact versions will be locked at install.

| Package | Version | Purpose |
|---|---|---|
| `next` | 16.5.3 | Framework; within OpenNext's supported range (`>=16.5.2`) |
| `react`, `react-dom` | 19.3.1 | UI |
| `@opennextjs/cloudflare` | 1.21.2 | Workers adapter |
| `wrangler` | 4.177.0 | Cloudflare CLI; needs Node 22.19 or later |
| `@supabase/supabase-js` | 2.121.0 | Database and auth |
| `@supabase/ssr` | 0.12.7 | Cookie sessions |
| — | — | Interface text uses a small typed dictionary (`src/lib/i18n.ts`); no i18n dependency in Phase 1 |
| `tailwindcss` | 4.3.5 | Styling |
| `shadcn` (CLI) | 4.24.1 | UI components |
| `lucide-react`, `sonner` | 1.96.0, 2.0.8 | Icons, toasts |
| `zod` | 4.6.7 | Validation; versions before 4.5.0 use much more Worker memory |
| `react-hook-form`, `@hookform/resolvers` | 7.94.0, 7.0.39 | Admin forms |
| `aws4fetch` | 1.0.20 | Signs R2 upload URLs |
| `@jsquash/webp`, `@jsquash/resize` | 1.5.0, 2.1.1 | Browser image processing |
| `hash-wasm` | 4.13.0 | Streaming SHA-256 |
| `heic-to` | 1.6.7 | iPhone HEIC decoding, loaded only when needed; LGPL-3.0 |
| `supabase` (CLI) | 3.8.0 | Migrations and generated types |
| `typescript` | 6.0.3 | Strict mode. (7.x is not yet supported by typescript-eslint via `eslint-config-next`; verified during Phase 1 install.) |
| `eslint` | 10.17.0 | Linting |
| `vitest`, `@playwright/test` | 5.1.2, 1.66.1 | Tests |

- Use **Node 24**, which satisfies every package above.
- **[prove]** TypeScript 7 and ESLint 10 are recent major versions. Confirm the Next.js lint configuration supports them; otherwise pin the previous major.
- Drive and YouTube are called with `fetch`. The `googleapis` package is unnecessary.

## 6. Environment variables

[`.env.example`](../.env.example) is the full list.

| Kind | Where it lives |
|---|---|
| `NEXT_PUBLIC_*` | Build-time variables; visible to everyone |
| Secrets | `wrangler secret put` in production, `.env.local` in development |
| CI credentials | GitHub Actions secrets |

Changes from the blueprint:

- Supabase keys use the newer publishable/secret names. Confirm these against the project dashboard.
- The single R2 bucket becomes a public and a private bucket.
- Added: YouTube, cache purge and email settings.

## 7. Google Drive OAuth plan

### One-time setup

1. Use the dedicated temple Google account. It starts on the free 15 GB quota (shared with Gmail/Photos); upgrade the same account later if photo volume requires it — no code or folder change is needed.
2. Create a Google Cloud project; enable the Drive API and YouTube Data API.
3. Configure the consent screen as External, with only `https://www.googleapis.com/auth/drive.file`. This scope is non-sensitive, so it needs only basic verification.
4. Set publishing status to **In production**.
5. Create a Web OAuth client with a localhost redirect.
6. Run `scripts/google-auth.ts` locally, sign in as the temple account, and save the refresh token directly as a Worker secret. Never paste it in chat.
7. The script creates the `Temple-Media` folder tree and prints the root folder ID.

With `drive.file`, the app only sees files it created. Photos added to Drive by hand will not appear in the gallery.

### Upload sequence

```mermaid
sequenceDiagram
  participant B as Admin browser
  participant S as Worker
  participant D as Google Drive
  participant R as R2 private
  participant P as Supabase
  B->>B: SHA-256 and type check
  B->>S: prepare (hash, name, size, album)
  S->>P: duplicate check, reserve row
  S->>D: create resumable session
  S-->>B: session URL + 2 signed R2 URLs
  B->>B: 400px and 1600px WebP
  B->>D: upload original in chunks
  B->>R: upload both WebP files
  B->>S: finalize
  S->>D: check size and sha256Checksum
  S->>R: check size and file signature
  S->>P: mark ready, status draft
```

- The browser processes 1-2 photos at a time in a Web Worker, so phones do not run out of memory.
- Each photo has its own state and Retry button. Interrupted Drive uploads resume.
- A duplicate links to the existing photo. If that photo was deleted, the admin is offered a restore.
- Accept JPEG, PNG, WebP and HEIC up to 50 MB, checked by content, not file extension.
- WebP conversion removes embedded metadata, including GPS location.
- A daily job clears uploads abandoned for more than 7 days.
- A weekly token check alerts Super Admins if Drive needs reauthorizing. Google expires tokens unused for 6 months.

**[prove]** Direct browser-to-Drive upload depends on the session being created with the site's `Origin` header. Test this in Phase 1. Fallback: send chunks through the Worker, within Cloudflare's 100 MB request limit.

## 8. Cloudflare R2 plan

| Bucket | Access | Contents |
|---|---|---|
| `temple-media-private` | Private | Draft and pending images |
| `temple-media-public` | `media.sriveeranjaneya.org.in` | Published images |
| `temple-next-cache` | Private | Page cache |
| `temple-backups` | Private | Encrypted database exports |

Keys are `thumbnails/{image-id}.webp` and `display/{image-id}.webp`.

- **Upload:** signed PUT URLs, valid 10 minutes, for one key and content type. CORS allows only the site's own origins.
- **Admin preview:** short-lived signed GET URLs.
- **Publish:** copy both files to the public bucket, then mark the row published. Processed in batches of 20.
- **Unpublish or delete:** mark the row, remove the public files and purge their CDN URLs. The private copy stays, so restore works.
- **Caching:** `public, max-age=31536000, immutable`. A replaced image gets a new ID. A visitor's browser may keep an image it already downloaded after it is unpublished.

At an estimated 330 KB per photo for both sizes, 10,000 photos need about 3.3 GB in each bucket, or **6.6 GB in total**, within the 10 GB free allowance. Beyond that, storage costs $0.0185 per GB-month; downloads are free.

## 9. Deployment plan

### Environments

| | Development | Production |
|---|---|---|
| Branch | `develop` | `main` |
| Supabase | Free project 1 | Free project 2 |
| Address | `workers.dev` | `sriveeranjaneya.org.in` |

Supabase Free allows two active projects, so this uses the whole allowance.

### Pipeline

1. Pull request: lint, type check, unit tests, RLS tests, build.
2. Merge to `develop`: migrate and deploy development, then run browser tests.
3. Merge to `main`: manual approval, database export, migrate, deploy, smoke test.
4. Rollback: redeploy the previous Worker version. Migrations must remain compatible with the previous release.

### Domain

`sriveeranjaneya.org.in` is registered and uses `motherdns.in` nameservers. It currently shows the host's default page, and its certificate was not trusted when tested.

1. Get access to the registrar account.
2. Record all existing DNS records. An MX record exists for `mail.sriveeranjaneya.org.in`, so ask whether any mailboxes are in use.
3. Add the domain to Cloudflare, copy the records, then change the nameservers.
4. Attach the Worker to the main domain, redirect `www`, and force HTTPS.

### Capacity and cost

| Service | Free limit | Watch for |
|---|---|---|
| Workers | 100,000 requests/day, 10 ms CPU | CPU errors: upgrade, then redeploy |
| R2 | 10 GB, 10M reads/month | Storage above 8 GB |
| Supabase | 500 MB database, 5 GB egress | Pausing; database above 400 MB |
| YouTube API | 10,000 units/day | Not expected to be reached |
| Google Drive | 15 GB free (shared with Gmail/Photos at launch) | Upgrade the temple Google account; roughly 5,000 photos at 3 MB each |

If reliable uptime or managed backups become essential, the next step is Supabase Pro at $25/month.

### Backups

A weekly GitHub Action exports the database, encrypts it, and stores 12 copies in R2. Restore is tested before launch. Drive holds the only copy of the original photos, so the temple should also keep a yearly copy on an external disk.

## 10. Security

| Risk | Control |
|---|---|
| **Donation details changed by an attacker** | Super Admin only, MFA enforced by the database, old and new values logged, email alert to all Super Admins |
| Super Admin account takeover | Authenticator-app MFA is mandatory; no public registration |
| Hidden buttons bypassed | Role checks in every server action, plus RLS |
| Privileged key misuse | Admin edits use the user's own session. The secret key is used only for inviting admins and scheduled jobs |
| Unapproved photos published | Database trigger blocks Content Admins; drafts stay in the private bucket |
| Private photo data exposed | Drive IDs, hashes and filenames are in a separate admin-only table |
| Malicious uploads | Type, size and signature checks; SVG is rejected |
| Script injection | Content stored as Markdown and sanitised; Content Security Policy |
| Login guessing | Supabase Auth limits plus Cloudflare rate limiting |
| Secrets leaked | `.gitignore`, secret scanning, server-only imports |

**The Super Admin address is also the public contact address.** Attackers will know which account to target, and losing that one mailbox could lock the temple out. It can stay as requested, but use a strong unique password, enable 2-Step Verification on Gmail, and add a second Super Admin before launch.

A security and RLS review is required before production deployment.

## Phase 1 scope, after sign-off

1. Website shell, layouts, Supabase setup and initial migrations.
2. Trial deployment to Workers, measuring CPU time and Worker size.
3. One photo through the full Drive and R2 path.

If item 2 or 3 fails, we revise this document before Phase 2.
