# 13 — Integration Requirements & Setup Guide

> **Purpose:** Step-by-step instructions for every third-party service used by NeatBoard + EasyResume. Follow these in order before running the app. All services start on a **free tier** — upgrade only when you hit a limit (see `11-environment-and-devops.md §10`).

---

## Quick Checklist

| # | Service | What You Get | Time |
|---|---------|-------------|------|
| 1 | [Neon](#1-neon--postgresql-database) | `DATABASE_URL`, `DIRECT_URL` | 5 min |
| 2 | [Upstash Redis](#2-upstash--redis-queue--cache) | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | 5 min |
| 3 | [Vercel](#3-vercel--nextjs-hosting) | Deploy URL, env var UI | 10 min |
| 4 | [Railway](#4-railway--scraper-worker) | Worker URL, deploy pipeline | 10 min |
| 5 | [Google OAuth](#5-google-oauth--sign-in-with-google) | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | 15 min |
| 6 | [Resend](#6-resend--transactional-email) | `RESEND_API_KEY` | 5 min |
| 7 | [Sentry](#7-sentry--error-tracking) | `SENTRY_DSN`, `SENTRY_AUTH_TOKEN` | 5 min |
| 8 | [Stripe](#8-stripe--payments-phase-2-only) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | 10 min |
| 9 | [GitHub Actions Secrets](#9-github-actions--cicd-secrets) | Repo secrets wired | 5 min |

---

## How To Use This Guide

1. Work through sections **1–7** before your first `npm run dev`. Section 8 is Phase 2 only.
2. Each section tells you exactly **which URL to open**, **which buttons to click**, and **which string to copy**.
3. Paste every credential into a local `.env.local` file (see template at the bottom of this doc).
4. For production, add the same env vars to Vercel via the Vercel dashboard (Section 3).

---

## 1. Neon — PostgreSQL Database

**What it is:** Hosted PostgreSQL. Free tier: 0.5 GB, 1 project, serverless scale-to-zero.

**Sign up:**
1. Go to → **https://neon.tech**
2. Click **"Sign up"** → Sign in with GitHub (fastest).

**Create a project:**
3. You land on the Neon console. Click **"New Project"**.
4. Fill in:
   - **Name:** `easyresume` (or any name — this is just a label)
   - **PostgreSQL version:** `16` (latest stable)
   - **Region:** Choose the region closest to your Vercel deployment (e.g., `US East (Ohio)` if using Vercel's default region `iad1`)
5. Click **"Create Project"**.

**Get your connection strings:**
6. You see a modal: **"Connection Details"**. Do NOT close it yet.
7. Find the dropdown that says **"Connection string"**. It shows one string.
8. **Copy the pooled connection string:**
   - In the dropdown, select **"Pooled connection"** (this is your `DATABASE_URL`).
   - It looks like: `postgresql://user:password@ep-xxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require`
   - Copy it → paste as `DATABASE_URL` in your `.env.local`.
9. **Copy the direct connection string:**
   - In the dropdown, switch to **"Direct connection"** (this is your `DIRECT_URL` — used by Prisma migrate only).
   - It looks like: `postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require`
   - Copy it → paste as `DIRECT_URL` in your `.env.local`.
10. Click **"Done"** to close the modal.

> If you closed the modal: Go to your project → click **"Connection Details"** in the left sidebar → use the same dropdown.

**Verify (optional):**
```bash
psql "postgresql://user:password@ep-xxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require" -c "SELECT version();"
```

**Env vars added:**
```env
DATABASE_URL="postgresql://..."   # pooled — used by Next.js app
DIRECT_URL="postgresql://..."     # direct — used by prisma migrate only
```

**Swap to another provider:**
- **Supabase:** Get the "URI" from Project → Settings → Database. Replace the two env vars. No code changes.
- **PlanetScale:** Replace `postgresql://` with PlanetScale's URL. Set `relationMode = "prisma"` in `schema.prisma`.

---

## 2. Upstash — Redis Queue & Cache

**What it is:** Serverless Redis. Free tier: 10,000 commands/day, 256 MB. Used for BullMQ job queue + search result cache.

**Sign up:**
1. Go to → **https://upstash.com**
2. Click **"Start for free"** → Sign in with GitHub.

**Create a Redis database:**
3. You land on the Upstash console. Click **"Create Database"**.
4. Fill in:
   - **Name:** `neatboard-redis`
   - **Type:** Regional (not Global — Global costs money)
   - **Region:** Same region as your Neon DB (e.g., `US-East-1`)
   - **TLS:** Leave enabled (required)
   - **Eviction:** Leave off (default)
5. Click **"Create"**.

**Get your credentials:**
6. Click on the database you just created.
7. Scroll down to the **"REST API"** section (not the Redis URL section — we want REST, not TCP).
8. Find these two values:
   - **UPSTASH_REDIS_REST_URL** — looks like `https://definite-cat-12345.upstash.io`
   - **UPSTASH_REDIS_REST_TOKEN** — a long JWT string
9. Click the copy icon next to each → paste into `.env.local`.

> **Why REST and not TCP?** Vercel serverless functions can't hold persistent TCP connections. The `@upstash/redis` library uses the REST API, which works fine in serverless. Railway worker uses the same lib.

**Env vars added:**
```env
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="AX..."
```

**Swap to another provider:**
- **Redis Cloud Free:** Get the Redis URL in `redis://user:pass@host:port` format. Change the client instantiation in `src/lib/redis.ts` to use `ioredis` instead of `@upstash/redis`. No other code changes.
- **Render Redis (paid add-on):** Same — swap client only.

---

## 3. Vercel — Next.js Hosting

**What it is:** Hosting for the Next.js app. Free Hobby tier: unlimited deploys, 100 GB bandwidth/month.

**Sign up:**
1. Go to → **https://vercel.com**
2. Click **"Sign Up"** → **"Continue with GitHub"**.
3. Authorize Vercel to access your GitHub account.

**Import the project:**
4. You land on the Vercel dashboard. Click **"Add New…"** → **"Project"**.
5. You see a list of your GitHub repos. Find `easyresume_temp` (or whatever the repo is named) → click **"Import"**.
6. Vercel auto-detects Next.js. Leave all framework settings as-is.
7. **Before clicking Deploy**, expand **"Environment Variables"** at the bottom.

**Add environment variables:**
8. Add every variable from your `.env.local` one by one:
   - Click **"Add"** → enter the key name → enter the value → select **"Production"**, **"Preview"**, and **"Development"** checkboxes → click **"Add"** again.
   - Required variables to add now:
     ```
     DATABASE_URL
     DIRECT_URL
     UPSTASH_REDIS_REST_URL
     UPSTASH_REDIS_REST_TOKEN
     BETTER_AUTH_SECRET
     GOOGLE_CLIENT_ID
     GOOGLE_CLIENT_SECRET
     NEXT_PUBLIC_APP_URL
     RESEND_API_KEY
     SENTRY_DSN
     INTERNAL_CRON_SECRET
     ```
9. For `NEXT_PUBLIC_APP_URL`:
   - Set to `https://your-project-name.vercel.app` for now (you can update after first deploy when you know the URL).
   - Later, when you add a custom domain, change this to your real domain.

**Deploy:**
10. Click **"Deploy"**. Vercel runs `prisma generate && next build`.
11. First deploy takes ~2–3 minutes. When it finishes, you get a URL like `easyresume-temp.vercel.app`.

**Add custom domain (optional):**
12. In your project → click **"Settings"** → **"Domains"** → **"Add"** → type your domain → follow DNS instructions.

**Generate `BETTER_AUTH_SECRET`:**
```bash
openssl rand -base64 32
```
Copy the output → paste as `BETTER_AUTH_SECRET`.

**Generate `INTERNAL_CRON_SECRET`:**
```bash
openssl rand -hex 24
```
Copy the output → paste as `INTERNAL_CRON_SECRET`.

**Env vars added:**
```env
NEXT_PUBLIC_APP_URL="https://your-app.vercel.app"
BETTER_AUTH_SECRET="..."
INTERNAL_CRON_SECRET="..."
```

---

## 4. Railway — Scraper Worker

**What it is:** Runs the background Node.js scraper worker. Free Hobby plan includes $5 credit/month (~500 hours of 0.5 vCPU).

**Sign up:**
1. Go to → **https://railway.app**
2. Click **"Login"** → **"Login with GitHub"**.
3. Authorize Railway.

**Create a project:**
4. On the Railway dashboard, click **"New Project"**.
5. Select **"Deploy from GitHub repo"**.
6. Find and select your repo.
7. Railway asks "Which service?" — click **"Add a service"** → **"GitHub Repo"**.

**Configure the worker service:**
8. After it appears, click on the service tile to open settings.
9. Go to **"Settings"** tab:
   - **Root Directory:** `scraper-worker` (the subdirectory containing the worker code)
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node dist/index.js`
   - **Watch Paths:** `scraper-worker/**`
10. Go to **"Variables"** tab. Add all the env vars the worker needs:
    ```
    DATABASE_URL          ← same pooled URL from Neon
    DIRECT_URL            ← same direct URL from Neon
    UPSTASH_REDIS_REST_URL
    UPSTASH_REDIS_REST_TOKEN
    NODE_ENV=production
    ```

**Deploy:**
11. Click **"Deploy"** (or push to main — Railway auto-deploys on git push).
12. Go to **"Deployments"** tab to watch build logs. A green checkmark = worker is running.

> **No public URL needed:** The worker is a background process (no HTTP server). It reads from the Redis queue and writes to the DB. Railway keeps it running.

**Monitor usage:**
13. In your Railway project, click **"Usage"** in the top nav to see how much of the $5 credit you've consumed this month.

**Swap to Render (free alternative):**
- Go to https://render.com → New → Background Worker → connect repo → set root dir + build/start commands.
- Caveat: Render free tier spins down after 15 min inactivity. Add a keep-alive cron or use Railway Hobby instead.

---

## 5. Google OAuth — Sign In With Google

**What it is:** Allows users to sign in via Google. Required by Better Auth. Free — no cost.

**Create a Google Cloud project:**
1. Go to → **https://console.cloud.google.com**
2. Sign in with your Google account.
3. At the top, click the project dropdown (it says "Select a project" or your current project name).
4. Click **"New Project"**.
5. Fill in:
   - **Project name:** `easyresume` (just a label)
   - **Organization:** Leave empty (personal account)
6. Click **"Create"**. Wait a few seconds, then select the new project from the dropdown.

**Enable Google OAuth:**
7. In the left sidebar, click **"APIs & Services"** → **"OAuth consent screen"**.
8. Choose **"External"** → click **"Create"**.
9. Fill in the form:
   - **App name:** `EasyResume`
   - **User support email:** your email
   - **Developer contact email:** your email
   - Leave everything else blank for now
10. Click **"Save and Continue"** through all pages (Scopes → Test Users → Summary) without adding anything extra.

**Create OAuth credentials:**
11. In the left sidebar, click **"APIs & Services"** → **"Credentials"**.
12. Click **"+ Create Credentials"** → **"OAuth client ID"**.
13. Fill in:
    - **Application type:** Web application
    - **Name:** `EasyResume Web`
    - **Authorized JavaScript origins:**
      - `http://localhost:3000`
      - `https://your-app.vercel.app` (add your Vercel URL)
    - **Authorized redirect URIs:**
      - `http://localhost:3000/api/auth/callback/google`
      - `https://your-app.vercel.app/api/auth/callback/google`
14. Click **"Create"**.

**Get your credentials:**
15. A modal shows your credentials:
    - **Client ID** → copy → paste as `GOOGLE_CLIENT_ID`
    - **Client Secret** → copy → paste as `GOOGLE_CLIENT_SECRET`
16. Click **"OK"**.

> **Going to production:** When you're ready to go live, go back to OAuth consent screen → click **"Publish App"** → **"Confirm**". This removes the "unverified app" warning for new users.

**Update authorized URIs later:**
- When you add a custom domain (e.g., `easyresume.app`), come back to this credential and add `https://easyresume.app` to both origins and redirect URIs.

**Env vars added:**
```env
GOOGLE_CLIENT_ID="123456789-xxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-..."
```

---

## 6. Resend — Transactional Email

**What it is:** Sends notification emails. Free tier: 3,000 emails/month, 100/day.

**Sign up:**
1. Go to → **https://resend.com**
2. Click **"Get started for free"** → sign up with GitHub or email.

**Get your API key (sandbox — for dev):**
3. You land on the Resend dashboard. Click **"API Keys"** in the left sidebar.
4. Click **"Create API Key"**.
5. Fill in:
   - **Name:** `neatboard-dev`
   - **Permission:** Full access
   - **Domain:** No restriction (for now)
6. Click **"Add"**.
7. **Copy the key immediately** — Resend only shows it once.
8. Paste as `RESEND_API_KEY` in `.env.local`.

**Add your domain (for production):**
9. Click **"Domains"** in the left sidebar → **"Add Domain"**.
10. Enter your domain (e.g., `easyresume.app`).
11. Resend shows you DNS records to add:
    - Add these TXT/MX/DKIM records to your domain's DNS (via Cloudflare, Namecheap, etc.)
12. Click **"Verify"** after adding the DNS records. DNS propagation takes up to 24h.

> **For local dev without a domain:** Set `FROM_EMAIL="onboarding@resend.dev"` in `.env.local` — Resend provides a sandbox sender that works without domain verification.

**Env vars added:**
```env
RESEND_API_KEY="re_..."
FROM_EMAIL="noreply@yourdomain.com"   # or "onboarding@resend.dev" for local dev
```

**Swap to another provider:**
- **SendGrid:** Replace `RESEND_API_KEY` with `SENDGRID_API_KEY`. Update `src/modules/email/sender.ts` to use the SendGrid SDK. No other changes.
- **AWS SES:** Same pattern — swap the sender implementation only.

---

## 7. Sentry — Error Tracking

**What it is:** Captures and reports runtime errors. Free tier: 5,000 errors/month.

**Sign up:**
1. Go to → **https://sentry.io**
2. Click **"Get started"** → sign up with GitHub.
3. Sentry asks to create an organization. Enter a name (e.g., `easyresume`) → click **"Create Organization"**.

**Create a project:**
4. Click **"Create project"**.
5. Select platform: **"Next.js"**.
6. Set alert frequency: **"Alert me on every new issue"** (good for early dev).
7. **Project name:** `neatboard` → click **"Create Project"**.

**Get your DSN:**
8. Sentry shows a setup page with your DSN — it looks like:
   `https://abc123@o123456.ingest.sentry.io/789012`
9. Copy it → paste as `SENTRY_DSN` in `.env.local`.

**Get your Auth Token (for source maps + releases):**
10. Click your avatar (bottom left) → **"User Auth Tokens"**.
11. Click **"Create New Token"**.
12. Give it a name: `neatboard-ci`.
13. Under **Scopes**, select:
    - `project:releases`
    - `org:read`
14. Click **"Create Token"** → copy the token → paste as `SENTRY_AUTH_TOKEN`.

> This token is used by the `@sentry/nextjs` wizard during build to upload source maps so stack traces show real file/line numbers.

**Env vars added:**
```env
SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/789012"
SENTRY_AUTH_TOKEN="sntrys_..."
NEXT_PUBLIC_SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/789012"
```

---

## 8. Stripe — Payments (Phase 2 Only)

> **Skip this section for Phase 0–1.** Come back when you're ready to launch the Referral Marketplace.

**What it is:** Payment processing for referral subscriptions. No monthly fee — 2.9% + 30¢ per transaction.

**Sign up:**
1. Go to → **https://stripe.com**
2. Click **"Start now"** → sign up with email.
3. Verify your email.

**Get test API keys:**
4. You land on the Stripe Dashboard. Make sure the toggle at the top says **"Test mode"** (toggle is on the right side, looks like "Test / Live").
5. In the left sidebar, click **"Developers"** → **"API keys"**.
6. You see two keys:
   - **Publishable key** — starts with `pk_test_...` → copy → paste as `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** — click **"Reveal test key"** → starts with `sk_test_...` → copy → paste as `STRIPE_SECRET_KEY`

**Set up a webhook (for payment confirmation):**
7. Still in **"Developers"** → click **"Webhooks"** in the left nav.
8. Click **"Add endpoint"**.
9. Fill in:
   - **Endpoint URL:** `https://your-app.vercel.app/api/webhooks/stripe`
   - **Events to listen to:** Click **"Select events"** → search and select:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_failed`
10. Click **"Add endpoint"**.
11. Click on the endpoint you just created → scroll down to **"Signing secret"** → click **"Reveal"** → copy → paste as `STRIPE_WEBHOOK_SECRET`.

**Activate your account (for live payments):**
12. When ready for real money, go to the Stripe dashboard → click **"Activate your account"** in the banner → fill in business details.
13. Swap `pk_test_` keys for `pk_live_` keys in your production env vars.

**Env vars added:**
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

---

## 9. GitHub Actions — CI/CD Secrets

**What it is:** Automated testing and deployment pipeline. Free: 2,000 min/month on public repos, 500 min/month on private repos.

**Add secrets to your repository:**
1. Go to your GitHub repo.
2. Click **"Settings"** (tab at the top of the repo page, not your profile settings).
3. In the left sidebar, click **"Secrets and variables"** → **"Actions"**.
4. Click **"New repository secret"** for each of the following:

| Secret Name | Value |
|------------|-------|
| `VERCEL_TOKEN` | Get from Vercel → Account Settings → Tokens → Create |
| `VERCEL_ORG_ID` | Get from Vercel → Account Settings → General → Your ID |
| `VERCEL_PROJECT_ID` | Get from Vercel → Project → Settings → General → Project ID |
| `DATABASE_URL` | The same pooled Neon URL |
| `DIRECT_URL` | The same direct Neon URL |
| `SENTRY_AUTH_TOKEN` | The Sentry auth token from Section 7 |

**Get Vercel Token:**
5. Go to **https://vercel.com/account/tokens**.
6. Click **"Create"** → name it `github-actions` → expiration: No expiration → click **"Create Token"** → copy it.

**Get Vercel Org ID and Project ID:**
7. Go to your Vercel project → **Settings** → **General**.
8. Scroll to the bottom — you see **"Project ID"** — copy it.
9. For Org ID: Go to **https://vercel.com/account** → scroll to **"Your ID"** section (under General) → copy it.

> These three Vercel values let the CI pipeline deploy to Vercel from GitHub Actions without you manually clicking.

---

## 10. Full `.env.local` Template

Copy this file, fill in the values, and save it as `.env.local` in the project root. **Never commit this file** (it is already in `.gitignore`).

```env
# ─── Database (Neon) ──────────────────────────────────────────────────────────
DATABASE_URL="postgresql://USER:PASS@HOST-pooler.REGION.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASS@HOST.REGION.aws.neon.tech/neondb?sslmode=require"

# ─── Redis Queue + Cache (Upstash) ───────────────────────────────────────────
UPSTASH_REDIS_REST_URL="https://YOUR-DB.upstash.io"
UPSTASH_REDIS_REST_TOKEN="AYour-token-here"

# ─── Auth (Better Auth) ──────────────────────────────────────────────────────
BETTER_AUTH_SECRET="generate-with-openssl-rand-base64-32"
BETTER_AUTH_URL="http://localhost:3000"   # change to prod URL in Vercel

# ─── Google OAuth ─────────────────────────────────────────────────────────────
GOOGLE_CLIENT_ID="123456789-xxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your-secret"

# ─── App URL ──────────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"   # change to prod URL in Vercel

# ─── Email (Resend) ───────────────────────────────────────────────────────────
RESEND_API_KEY="re_your_key_here"
FROM_EMAIL="onboarding@resend.dev"            # use resend.dev for local dev

# ─── Error Tracking (Sentry) ──────────────────────────────────────────────────
SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/789012"
NEXT_PUBLIC_SENTRY_DSN="https://abc123@o123456.ingest.sentry.io/789012"
SENTRY_AUTH_TOKEN="sntrys_your_token_here"

# ─── Internal Cron Security ───────────────────────────────────────────────────
INTERNAL_CRON_SECRET="generate-with-openssl-rand-hex-24"

# ─── Payments (Stripe — Phase 2 only, skip for now) ──────────────────────────
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
# STRIPE_SECRET_KEY="sk_test_..."
# STRIPE_WEBHOOK_SECRET="whsec_..."
```

---

## 11. First Run Checklist

After filling in all env vars, run these commands in order:

```bash
# 1. Install dependencies
npm install

# 2. Push schema to Neon (creates all tables)
npx prisma migrate deploy

# 3. Seed initial data (roles, test user, etc.)
npx prisma db seed

# 4. Start the dev server
npm run dev
```

Open http://localhost:3000 — you should see the EasyResume landing page. Sign in with Google to confirm OAuth works.

**Verify each integration:**
- [ ] DB: `npx prisma studio` opens and shows tables
- [ ] Auth: Google sign-in flow completes successfully
- [ ] Redis: Check Upstash dashboard → command count goes up on page load (if any caching is wired)
- [ ] Email: Test by triggering a password reset or notification manually
- [ ] Sentry: Throw a test error via the Sentry wizard `npx @sentry/wizard@latest -i nextjs` or manually call `Sentry.captureException(new Error("test"))`

---

## 12. Environment-Specific Notes

| Setting | `localhost` | Vercel Preview | Vercel Production |
|---------|------------|----------------|-------------------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | `https://your-app-git-branch.vercel.app` | `https://yourdomain.com` |
| `BETTER_AUTH_URL` | `http://localhost:3000` | Your preview URL | Your production URL |
| `FROM_EMAIL` | `onboarding@resend.dev` | `onboarding@resend.dev` | `noreply@yourdomain.com` |
| Google OAuth redirect | `localhost:3000` callback | Add preview URL in GCloud | Add prod URL in GCloud |
| Stripe | Test keys (`pk_test_`) | Test keys | Live keys (`pk_live_`) |

> **Tip:** In Vercel's env var UI, you can scope a variable to Production only, Preview only, or both. Set `FROM_EMAIL` differently for Production vs Preview this way.
