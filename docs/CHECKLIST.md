# Checklist

## Needed for sign-off

- [ ] Architecture approved
- [ ] Permissions approved: Content Admins manage announcements, events, videos and photo drafts; everything else is Super Admin only
- [x] Google Drive: temple Google account, free 15 GB at launch, upgrade later if needed (committee decision, 29 Dec 2026)
- [ ] Email service approved for password resets and security alerts (proposed: Resend)

## Needed before Phase 1

- [x] Node 24 installed on Windows (v24.22.3, 29 Dec 2026)
- [ ] Git for Windows reinstalled (`git` is not available in PowerShell; WSL has Git 2.34.1)
- [ ] GitHub repository
- [ ] Supabase account
- [ ] Cloudflare account
- [ ] Google Cloud project

## Needed before launch

- [x] Site logo: crop of the Hanuman photo (decided); replace with HD original later
- [x] UPI QR: committee decided to use the supplied QR as-is; replace anytime from the dashboard
- [ ] UPI ID text (optional; QR works without it)
- [ ] Bank details confirmed by the committee
- [ ] Second Super Admin
- [ ] Domain registrar access, and whether mail on the domain is used
- [x] Deity photos (current quality now, HD later), pooja timings, yearly festivals incl. Vaaraahi Navaraatri, Ganapathi Utsavams (Bhadrapada) and Dasara Navaraatri (Ashwija) — received 29 Dec 2026
- [ ] Temple history in both languages
- [ ] Permission to use the 7 other photos in `images/`
- [ ] Yearly panchangam dates entered by an admin (Poorvabhadra, Sankatahara Chathurthi, festivals)
- [ ] Social media links

## Phases

### Phase 1: Foundation
- [x] Next.js, TypeScript (strict), Tailwind CSS (shadcn/ui components adopted in Phase 2 styling pass)
- [x] Public layouts and admin shell (`/admin` preview; login in Phase 3)
- [x] Environment variable template (`.env.example`)
- [x] Initial migrations written (`supabase/migrations/0001-0006` + `seed.sql`); apply once the Supabase project exists
- [x] Supabase dev project created and migrations 0001-0006 applied (verified 29 Dec 2026)
- [ ] CI: lint, type check, tests, build (run locally for Phase 1 preview)
- [ ] Trial Workers deployment with CPU measured
- [ ] One photo through Drive and R2
- [ ] Weekly encrypted database export

### Phase 2: Public website
- [ ] Home, About, Deities, Poojas, Festivals, Events
- [ ] Per-event photos and videos: linked albums and linked YouTube videos shown on each festival/event page (media added later)
- [ ] Announcements, Donations with disclaimer, Contact, Privacy
- [ ] Telugu/English switcher

### Phase 3: Admin dashboard
- [ ] Login, MFA, password reset, roles
- [ ] Content management for all modules
- [ ] Admin user management, audit log, donation alerts

### Phase 4: Gallery
- [ ] Categories, albums, filters, search, pagination
- [ ] Full-screen viewer, approval queue

### Phase 5: Drive and R2
- [ ] Bulk upload, progress, retry, duplicate detection
- [ ] Publish, unpublish, soft delete, restore
- [ ] Tested with 20-50 photos

### Phase 6: YouTube
- [ ] Videos, playlists, latest and featured
- [ ] Live darshan with manual override

### Phase 7: Production
- [ ] Security and RLS review
- [ ] Mobile, Telugu rendering, accessibility and performance tests
- [ ] SEO: metadata, sitemap, robots, structured data, `hreflang`
- [ ] Backup restore tested
- [ ] Usage monitoring
- [ ] Domain moved to Cloudflare and site launched

## Out of scope

Payment gateway, online payments, online booking, public registration, video uploads.
