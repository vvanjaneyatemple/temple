# Sri Veeranjaneya Swamy Devalayam — Website Wiki & Operations Guide

> Complete reference for hosting, DNS, Supabase, Admin Dashboard, and ongoing maintenance.
> You can also copy this file directly into the **GitHub Wiki** tab (`https://github.com/vvanjaneyatemple/temple/wiki`).

---

## 1. Temple & Account Details

- **Temple:** Sri Veeranjaneya Swamy Devalayam / శ్రీ వీరాంజనేయ స్వామి దేవాలయం
- **Committee:** Vaidehinagar Sri Veeranjaneya Swami Devalaya Committee (Regd. No. 463 / 2015)
- **Address:** Road No. 9/7 and 3/7, Vaidehinagar, Vanasthalipuram, Hyderabad – 500070
- **Official Email / Super Admin:** `vvanjaneyatemple@gmail.com`
- **Phone:** `+91 94400 57817`
- **YouTube Channel ID:** `UCm9pzI2_NocCtk6hXOpVi7g`
- **Domain:** `https://www.sriveeranjaneya.org.in`
- **GitHub Repository:** `https://github.com/vvanjaneyatemple/temple` (private, `main` branch)

---

## 2. How the Website Is Hosted ($0/month Architecture)

```text
Visitor Browser (sriveeranjaneya.org.in)
        │
        ▼  HTTPS (Free SSL)
Vercel Hobby (Next.js 16 App Router) ◄── Auto-deploys on push to GitHub `main`
        │
        ├──► Supabase PostgreSQL (RLS) — announcements, festivals, deities, poojas,
        │    donations, gallery metadata, videos, contact info, admin_profiles, audit_logs
        ├──► Supabase Auth — Admin login + mandatory TOTP MFA for Super Admins
        ├──► Supabase Storage (`gallery` bucket) — fast WebP photos (400px + 1600px)
        ├──► YouTube — embedded temple videos & Live Darshan
        └──► Google Drive (optional, 15 GB free) — original full-resolution photo backup
```

### How Updates Go Live
1. Push any commit to the `main` branch on GitHub (`vvanjaneyatemple/temple`).
2. Vercel automatically detects the push, runs `npm run build`, and deploys to production in ~1 minute.
3. To roll back a bad release: open **Vercel → Deployments**, click `...` on any previous Ready deployment, and choose **Instant Rollback**.

---

## 3. Domain & DNS Configuration (MotherDNS / Plesk)

Domain `sriveeranjaneya.org.in` is managed in **MotherDNS** (Plesk DNS panel).

| Record Type | Host / Domain Name | Value / Target | Notes |
|---|---|---|---|
| **A** | *(empty / root)* `sriveeranjaneya.org.in.` | `76.76.21.21` | Points root domain to Vercel (308 redirects to `www`) |
| **CNAME** | `www` | `cname.vercel-dns.com` | Serves production site on `www.sriveeranjaneya.org.in` |
| **MX / TXT / SRV** | *(existing)* | `mail.sriveeranjaneya.org.in` / DKIM | **DO NOT MODIFY** — keeps temple email working |

> Note: Plesk may display a yellow notice saying *"The website's domain name resolves to a different IP address"*. That is expected because the website is hosted on Vercel rather than Plesk.

---

## 4. Environment Variables (Vercel & `.env.local`)

Never commit `.env.local` or secrets to GitHub. Set these in **Vercel → Project → Settings → Environment Variables**.

### Required for Production
| Variable | Value / Source |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Project Settings → API → Publishable (`sb_publishable_...`) key |
| `SUPABASE_SECRET_KEY` | Supabase Project Settings → API → Secret (`sb_secret_...`) key *(server-only)* |
| `NEXT_PUBLIC_SITE_URL` | `https://www.sriveeranjaneya.org.in` |
| `YOUTUBE_CHANNEL_ID` | `UCm9pzI2_NocCtk6hXOpVi7g` |

### Optional Integrations (add anytime, then Redeploy)
| Feature | Variables |
|---|---|
| **Automatic Live Darshan check** | `YOUTUBE_API_KEY`, `CRON_SECRET` |
| **Donation-change Email Alerts (Resend)** | `EMAIL_API_KEY`, `EMAIL_FROM` |
| **Donation-change WhatsApp Alerts (CallMeBot)** | `WHATSAPP_ALERT_PHONE`, `CALLMEBOT_APIKEY` *(or `WHATSAPP_ALERT_PHONES`)* |
| **Google Drive 15 GB Original Photo Backup** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_DRIVE_FOLDER_ID` |

---

## 5. Supabase Setup

### Database Migrations
All SQL migrations live in `supabase/migrations/` and are applied in order (`0001` through `0009`):
- `0001`–`0005`: Core schema, RLS policies, audit log triggers, public content tables, donations, gallery, videos.
- `0008_gallery_storage.sql`: Creates public `gallery` storage bucket, upload/delete policies, and 4 starter categories (`Daily Poojas`, `Festivals`, `Temple`, `Events`).
- `0009_fix_audit_log_trigger.sql`: Fixes audit trigger for tables keyed by `image_id`.

### Auth URL Configuration (Required for Production Login)
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://www.sriveeranjaneya.org.in`
- **Redirect URLs:**
  - `https://www.sriveeranjaneya.org.in/**`
  - `http://localhost:3000/**` *(if still testing locally)*

---

## 6. Admin Dashboard Guide (`/admin`)

### Roles & Security
- **Super Admin** (`super_admin`): Full access to every module + can publish/approve content + manage Admin Users + view Audit Logs. **Mandatory TOTP MFA** (Google Authenticator / Authy) is enforced at `/admin/mfa`.
- **Content Admin** (`content_admin`): Can create draft Announcements, upload draft Gallery photos, and submit them for Super Admin review. Cannot publish directly or modify Donations/Users.
- Any admin can change their own password from `/admin`.

### Modules
| Module | Path | Who Can Access | What It Manages |
|---|---|---|---|
| **Dashboard** | `/admin` | All Admins | Overview, pending review count, Change Password |
| **Announcements** | `/admin/announcements` | All Admins | Bilingual notices (draft → review → publish) |
| **Videos & Live** | `/admin/videos` | All Admins | YouTube videos + Live Darshan manual refresh |
| **Photo Gallery** | `/admin/gallery` | All Admins | Albums, bulk browser WebP upload (400px + 1600px + SHA-256 duplicate check), bulk submit/approve/delete |
| **Festivals** | `/admin/festivals` | Super Admin | Annual festival calendar (Telugu & English) |
| **Donation Details** | `/admin/donations` | Super Admin | Bank A/C, IFSC, UPI ID, QR code *(triggers email + WhatsApp alert on change)* |
| **Deities** | `/admin/deities` | Super Admin | Presiding deity & parivara devatas |
| **Pooja Schedule** | `/admin/poojas` | Super Admin | Weekly opening hours & daily/special poojas |
| **Contact Info** | `/admin/contact` | Super Admin | Address, phone, email, Google Maps & YouTube links |
| **Audit Logs** | `/admin/audit-logs` | Super Admin | Full change history of all database edits |
| **Admin Users** | `/admin/users` | Super Admin | Create logins with one-time temp password, change roles, disable/remove (last active Super Admin is protected) |

---

## 7. Optional Integrations Setup

### A. YouTube Live Darshan Auto-Check (Free every 5 minutes)
Vercel Hobby limits built-in crons in `vercel.json` to once per day (`0 6 * * *`). To check Live Darshan every 5 minutes for free:
1. Create a YouTube Data API v3 key in [Google Cloud Console](https://console.cloud.google.com) (restricted to YouTube Data API v3) and set `YOUTUBE_API_KEY` + a random `CRON_SECRET` in Vercel.
2. Create a free job at [cron-job.org](https://cron-job.org) calling `https://www.sriveeranjaneya.org.in/api/cron/youtube` every 5 minutes with header `Authorization: Bearer <CRON_SECRET>`.

### B. Google Drive 15 GB Original-Photo Backup
1. In Google Cloud Console, enable **Google Drive API** and create an OAuth 2.0 Web Client with redirect URI `http://localhost:3456/callback`.
2. Put `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and run:
   ```bash
   node scripts/google-auth.mjs
   ```
3. Copy the printed `GOOGLE_REFRESH_TOKEN` and `GOOGLE_DRIVE_FOLDER_ID` into `.env.local` and Vercel Environment Variables, then redeploy.

### C. Donation Change Alerts (Email + WhatsApp)
- **Email (Resend):** Sign up at [resend.com](https://resend.com) (free tier), set `EMAIL_API_KEY` and `EMAIL_FROM` in Vercel. All Super Admins receive an alert whenever bank/UPI/QR details change.
- **WhatsApp (CallMeBot — Free):** From the committee WhatsApp phone, send `I allow callmebot to send me messages` to CallMeBot's number to get an API key, then set `WHATSAPP_ALERT_PHONE` (e.g. `919440057817`) and `CALLMEBOT_APIKEY` in Vercel.
