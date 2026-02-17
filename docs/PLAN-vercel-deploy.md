# 🚀 EasyResume — Vercel Deployment Guide (End-to-End)

> Deploy EasyResume to production on **Vercel (free tier)** with a **free PostgreSQL database** — zero cost, zero Docker, zero Playwright.

---

## Prerequisites

Before you begin, make sure you have:

- [ ] A [GitHub](https://github.com) account (repo pushed)
- [ ] A [Vercel](https://vercel.com) account (free Hobby plan)
- [ ] Node.js 18+ installed locally
- [ ] The EasyResume codebase with the `@react-pdf/renderer` migration completed (no Playwright dependency)

---

## Step 1: Choose a Free PostgreSQL Database

You have three strong options. All work with Prisma and `@prisma/adapter-pg` without any code changes.

### Option Comparison

| Feature | Neon (⭐ Recommended) | Supabase | Vercel Postgres |
|---|---|---|---|
| **Free storage** | 512 MB | 500 MB | 256 MB |
| **Compute** | 100 CU-hours/mo | Shared CPU | 60 compute hours |
| **Scale to zero** | ✅ Yes (5 min idle) | ❌ Paused after 7 days inactive | ✅ Yes |
| **Connection pooling** | ✅ Built-in | ✅ Built-in (PgBouncer) | ✅ Built-in |
| **Projects** | 20 free | 2 free | 1 per Hobby |
| **Prisma compatible** | ✅ Native | ✅ Native | ✅ Native (is Neon) |
| **Serverless driver** | ✅ `@neondatabase/serverless` | ✅ `@supabase/supabase-js` | ✅ `@vercel/postgres` |
| **Setup effort** | 2 min | 3 min | 1 min (Vercel integration) |

> [!TIP]
> **Recommended: Neon** — Generous free tier, native Vercel integration, scale-to-zero saves compute hours, and works with your existing `pg` Pool connection without code changes.

---

## Step 2: Set Up Neon Database

### 2.1 Create a Neon Account

1. Go to [neon.tech](https://neon.tech) and sign up (GitHub OAuth works)
2. Click **"Create Project"**
3. Name it: `easyresume`
4. Region: Choose the closest to your Vercel deployment region (e.g., `us-east-1` for default Vercel)
5. PostgreSQL version: **16** (latest stable)
6. Click **"Create Project"**

### 2.2 Get Your Connection String

After project creation, Neon shows you a connection string. Copy it — it looks like:

```
postgresql://neondb_owner:abc123xyz@ep-cool-thunder-12345.us-east-2.aws.neon.tech/neondb?sslmode=require
```

> [!IMPORTANT]
> Copy the **pooled connection string** (with `-pooler` in the hostname). This is critical for serverless environments like Vercel where connection limits matter.
>
> Pooled format:
> ```
> postgresql://neondb_owner:abc123xyz@ep-cool-thunder-12345-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
> ```
> Notice the `-pooler` suffix in the hostname.

### 2.3 Test the Connection Locally

```bash
# Set the DATABASE_URL in your .env file
echo 'DATABASE_URL="postgresql://neondb_owner:abc123xyz@ep-cool-thunder-12345-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"' > .env.local
```

```bash
# Push your Prisma schema to Neon
npx prisma db push

# Seed the templates
npx prisma db seed

# Verify with Prisma Studio
npx prisma studio
```

You should see the 3 templates (ATS Single Column, Modern Two-Column, Compact Professional) in the `templates` table.

---

## Step 3: Push Code to GitHub

### 3.1 Ensure `.gitignore` is correct

Make sure these are in your `.gitignore`:

```gitignore
# Environment
.env
.env.local
.env.production.local

# Dependencies
node_modules/

# Build
.next/

# Prisma
prisma/*.db

# Editor
.vscode/
.idea/
```

### 3.2 Push to GitHub

```bash
git add .
git commit -m "chore: production-ready (react-pdf migration, no Playwright)"
git push origin main
```

---

## Step 4: Deploy to Vercel

### 4.1 Import Project

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your `easyresume` repository
4. Vercel auto-detects **Next.js** — no framework config needed

### 4.2 Configure Environment Variables

Before clicking "Deploy", add these environment variables in the Vercel dashboard:

| Variable | Value | Notes |
|---|---|---|
| `DATABASE_URL` | `postgresql://neondb_owner:...@ep-...-pooler...neon.tech/neondb?sslmode=require` | Neon pooled connection string |
| `BETTER_AUTH_SECRET` | `<random-64-char-string>` | Generate with command below |
| `BETTER_AUTH_URL` | `https://your-app.vercel.app` | Your Vercel deployment URL |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` | Same as above |

**Generate a secure auth secret:**

```bash
openssl rand -base64 48
```

> [!CAUTION]
> **Do NOT reuse your local dev secret.** Generate a new one for production. And **never** commit secrets to git.

> [!WARNING]
> For `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`: On the first deploy you won't know the exact URL yet. Set them to a placeholder like `https://easyresume.vercel.app`, deploy once, then update them with the actual URL Vercel gives you, and **redeploy**.

### 4.3 Configure Build Settings

Vercel should auto-detect these, but verify:

| Setting | Value |
|---|---|
| **Framework Preset** | Next.js |
| **Build Command** | `next build` (or `npm run build`) |
| **Output Directory** | `.next` |
| **Install Command** | `npm install` (auto-runs `postinstall` → `prisma generate`) |
| **Node.js Version** | 18.x or 20.x |

### 4.4 Deploy

Click **"Deploy"** and wait ~2 minutes. Vercel will:

1. Install dependencies (`npm install`)
2. Run `prisma generate` (via `postinstall` script)
3. Build the Next.js app (`next build`)
4. Deploy to the edge

---

## Step 5: Post-Deploy Setup

### 5.1 Run Database Migrations

After the first successful deploy, you need to push the schema to Neon. You already did this in Step 2.3, but if you haven't:

```bash
# From your local machine, with DATABASE_URL pointing to Neon
npx prisma db push
npx prisma db seed
```

> [!NOTE]
> Vercel does NOT run migrations automatically. You run them from your local machine (or CI/CD). The `prisma db push` command is safe to run multiple times — it only applies missing changes.

### 5.2 Update Auth URLs

1. Go to your Vercel dashboard → Project → **Settings** → **Environment Variables**
2. Update `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` with the actual Vercel URL (e.g., `https://easyresume-abc123.vercel.app`)
3. Click **"Redeploy"** from the Deployments tab (pick the latest deployment → ⋮ → Redeploy)

### 5.3 Add a Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your domain (e.g., `easyresume.com`)
3. Vercel provides DNS instructions (A record or CNAME)
4. Update `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to your custom domain
5. Redeploy

---

## Step 6: Verify Everything Works

### Checklist

- [ ] **Landing page** loads at `https://your-app.vercel.app`
- [ ] **Register** a new account (email + password)
- [ ] **Login** works and session persists
- [ ] **Create a resume** from the dashboard
- [ ] **Editor** loads with form fields
- [ ] **Preview panel** renders the resume HTML
- [ ] **Switch templates** — all 3 templates render correctly
- [ ] **Export to PDF** — downloads a valid A4 PDF file
- [ ] **Autosave** works (edit a field, refresh, data persists)
- [ ] **Logout** and **login** again — data persists

---

## Architecture Overview (Production)

```
┌─────────────────────────────────────────────────────┐
│                    VERCEL (Hobby)                    │
│                                                     │
│  ┌───────────────┐  ┌──────────────────────────┐    │
│  │  Static Files  │  │  Serverless Functions    │    │
│  │  (CDN Edge)    │  │  (Node.js 20)            │    │
│  │                │  │                          │    │
│  │  • HTML/CSS/JS │  │  • /api/auth/*           │    │
│  │  • Assets      │  │  • /api/preview          │    │
│  │                │  │  • /api/export/[id]      │    │
│  │                │  │  • Server Components     │    │
│  └───────────────┘  │                          │    │
│                     │  @react-pdf/renderer      │    │
│                     │  (in-process, ~50ms)      │    │
│                     └──────────┬───────────────┘    │
│                                │                    │
└────────────────────────────────│────────────────────┘
                                 │ PostgreSQL (SSL)
                                 ▼
                    ┌──────────────────────┐
                    │    NEON (Free Tier)   │
                    │                      │
                    │  • 512 MB storage     │
                    │  • Connection pooling │
                    │  • Scale-to-zero      │
                    │  • Auto-suspend 5min  │
                    └──────────────────────┘
```

---

## Environment Variables Reference

| Variable | Required | Example | Where Used |
|---|---|---|---|
| `DATABASE_URL` | ✅ | `postgresql://...@...neon.tech/neondb?sslmode=require` | `src/lib/db.ts`, `prisma/seed.ts` |
| `BETTER_AUTH_SECRET` | ✅ | `kGx7...48 chars...zQ==` | `better-auth` internal |
| `BETTER_AUTH_URL` | ✅ | `https://your-app.vercel.app` | Better Auth redirect URLs |
| `NEXT_PUBLIC_APP_URL` | ✅ | `https://your-app.vercel.app` | `src/modules/auth/auth.client.ts` |
| `NODE_ENV` | Auto | `production` | Set by Vercel automatically |

---

## Cost Breakdown

| Service | Plan | Monthly Cost | Limits |
|---|---|---|---|
| **Vercel** | Hobby | $0 | 100GB bandwidth, 1M function invocations |
| **Neon** | Free | $0 | 512MB storage, 100 CU-hours, 5GB egress |
| **Total** | | **$0** | Handles ~1000 active users comfortably |

### When You'll Need to Upgrade

| Trigger | Upgrade |
|---|---|
| Database > 512 MB | Neon Launch ($19/mo) or Supabase Pro ($25/mo) |
| > 100GB/mo bandwidth | Vercel Pro ($20/mo) |
| > 100 CU-hours compute | Neon Launch ($19/mo) |
| Custom domain SSL | Free on both Vercel and Neon |
| Team collaboration | Vercel Pro ($20/user/mo) |

---

## Troubleshooting

### Build Fails: "Cannot find module '@prisma/client'"

The `postinstall` script should run `prisma generate` automatically. If it doesn't:

```bash
# Add to your build command in Vercel:
prisma generate && next build
```

### Database Connection Timeout

Neon free tier suspends after 5 minutes of inactivity. The first request after suspension takes ~1-2 seconds (cold start). This is normal behavior.

If you see connection timeouts in logs:

1. Verify `DATABASE_URL` uses the `-pooler` hostname
2. Check that `sslmode=require` is in the connection string
3. Ensure Neon project is not explicitly paused in the dashboard

### "BETTER_AUTH_URL mismatch"

Better Auth validates the request origin against `BETTER_AUTH_URL`. If you see auth errors:

1. Make sure `BETTER_AUTH_URL` matches your actual deployment URL exactly (including `https://`)
2. If using a custom domain, update this variable
3. Redeploy after changing

### PDF Export Fails

Since we migrated to `@react-pdf/renderer`, PDF generation is in-process (no external binary). If it fails:

1. Check Vercel function logs for errors
2. Ensure the resume content is valid JSON
3. Verify template templates exist (check seed data via Prisma Studio)

### "Module not found: pg"

The `pg` package must be in `dependencies` (not `devDependencies`). Verify in `package.json`:

```json
"dependencies": {
  "pg": "^8.18.0",
  "@prisma/adapter-pg": "^7.4.0"
}
```

---

## Alternative: Using Supabase Instead of Neon

If you prefer Supabase, the only difference is the connection string format. No code changes required.

### Setup

1. Go to [supabase.com](https://supabase.com) → Create project → Name it `easyresume`
2. Set a database password
3. Go to **Settings** → **Database** → **Connection string** → **URI**
4. Copy the **Pooler** connection string (port `6543`):

```
postgresql://postgres.xxxx:your-password@aws-0-us-east-1.pooler.supabase.com:6543/postgres
```

5. Use this as `DATABASE_URL` in Vercel

### Supabase-Specific Notes

- Free tier allows **2 projects** (vs Neon's 20)
- Projects **pause after 7 days of inactivity** — you need to manually unpause them from the dashboard
- 500 MB database storage
- No scale-to-zero (always-on within the free tier)

---

## Alternative: Using Vercel Postgres (Neon Integration)

The easiest option if you want everything in one dashboard.

### Setup

1. In your Vercel project → **Storage** tab → **Create Database** → **Postgres**
2. Vercel creates a Neon database and auto-populates `DATABASE_URL` (and variants like `POSTGRES_URL`) in your environment variables
3. Run migrations from local: `npx prisma db push && npx prisma db seed`
4. Redeploy

### Vercel Postgres-Specific Notes

- **60 compute hours** (less than direct Neon's 100 CU-hours)
- **256 MB storage** (less than direct Neon's 512 MB)
- Auto-configured environment variables — less manual setup
- Uses the same Neon infrastructure under the hood

---

## CI/CD: Automatic Deployments

Once deployed, Vercel automatically redeploys on every push to `main`:

```
git push origin main → Vercel builds → Production update (~2 min)
```

### Preview Deployments

Every pull request gets a unique preview URL:

```
feat/new-template → https://easyresume-git-feat-new-template.vercel.app
```

No additional configuration needed — this is built into Vercel's Hobby plan.

---

## Quick Start Summary

```bash
# 1. Create Neon database at neon.tech, copy pooled connection string

# 2. Test locally
echo 'DATABASE_URL="postgresql://...pooler...neon.tech/neondb?sslmode=require"' > .env.local
npx prisma db push
npx prisma db seed

# 3. Push to GitHub
git add . && git commit -m "ready for production" && git push origin main

# 4. Import to Vercel at vercel.com/new
#    Add env vars: DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL
#    Click Deploy

# 5. After deploy, update BETTER_AUTH_URL and NEXT_PUBLIC_APP_URL with actual URL
#    Redeploy

# Done! 🎉
```
