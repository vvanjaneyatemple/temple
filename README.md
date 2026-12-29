# Sri Veeranjaneya Swamy Devalayam — Official Website

Bilingual (**Telugu** default `/te`, **English** `/en`) temple website and committee Admin Dashboard for **Sri Veeranjaneya Swamy Devalayam**, Vaidehinagar, Vanasthalipuram, Hyderabad – 500070.

- **Live Website:** [https://www.sriveeranjaneya.org.in](https://www.sriveeranjaneya.org.in)
- **Admin Dashboard:** [https://www.sriveeranjaneya.org.in/admin](https://www.sriveeranjaneya.org.in/admin)
- **Full Wiki & Operations Guide:** [`docs/WIKI.md`](docs/WIKI.md)

---

## Tech & Free Hosting Stack ($0/month)

| Layer | Service | Purpose |
|---|---|---|
| **Framework** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 | Bilingual public pages + protected Admin Dashboard |
| **Web Hosting** | Vercel (Hobby / Free) | Auto-deploys from GitHub `main`, free HTTPS/SSL |
| **Database & Auth** | Supabase (Free) | PostgreSQL with RLS, Email/Password Auth, TOTP MFA for Super Admins |
| **Web Photo Storage** | Supabase Storage (`gallery` bucket) | Optimized WebP thumbnails (400px) & display images (1600px) |
| **Original Photo Backup** | Google Drive (Free 15 GB, optional) | Original full-resolution photo archive (`Temple-Media` folder) |
| **Videos & Live Darshan** | YouTube (`UCm9pzI2_NocCtk6hXOpVi7g`) | Embedded videos & live stream status |
| **Domain & Email** | MotherDNS (`sriveeranjaneya.org.in`) | DNS for website (`A` + `CNAME`) while keeping `MX` email intact |

---

## Local Development

```bash
# 1. Install dependencies (Node.js 24+ recommended)
npm install

# 2. Copy environment template and fill in values
cp .env.example .env.local

# 3. Start local dev server (http://localhost:3000)
npm run dev
```

### Verification Commands

```bash
npm run lint       # ESLint check
npm run typecheck  # TypeScript check
npm run build      # Production Next.js build
```

See [`docs/WIKI.md`](docs/WIKI.md) for complete deployment, DNS, Supabase, Admin, and optional integration instructions.
