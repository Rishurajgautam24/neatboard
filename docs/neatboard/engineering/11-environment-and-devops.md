# 11 — Environment and DevOps

> Infrastructure configuration, environment variables, deployment strategy, and operational runbooks for NeatBoard integrated into the EasyResume platform.

---

## Free Tier First Policy

> **We run entirely on free tiers until revenue justifies upgrades.** Every service below has been chosen because it offers a meaningful free tier that can carry us through MVP and early growth. All services are swappable — the env var abstraction means switching providers is a config change, not a code rewrite.

For a step-by-step account creation and credential setup guide, see [13-integration-setup.md](./13-integration-setup.md).

---

## 1. Services Map

| Service | Provider | Free Tier Limits | Swap-To If Outgrown |
|---------|----------|-----------------|---------------------|
| Next.js App | Vercel | Hobby: unlimited deployments, 100GB bandwidth | Vercel Pro $20/mo |
| PostgreSQL | Neon | Free: 0.5 GB storage, 1 branch, 1 compute | Neon Launch $19/mo or Supabase Free (500MB) |
| Redis (Queue + Cache) | Upstash | Free: 10,000 commands/day, 256MB | Upstash Pay-as-you-go ~$0.20/100k cmds |
| Scraper Worker | Railway | Hobby: $5 free credit/mo (covers ~500 hours) | Railway Pro $20/mo |
| Email | Resend | Free: 3,000 emails/mo, 100/day | Resend Pro $20/mo (50k emails) |
| Payments | Stripe | Free: no monthly fee, 2.9%+30¢ per transaction | No upgrade needed — same account |
| Error Tracking | Sentry | Free: 5,000 errors/mo, 1 user | Sentry Team $26/mo |
| CI/CD | GitHub Actions | Free: 2,000 min/mo on public repos | GitHub Team $4/user/mo |

---

## 2. Environment Variables

### Next.js App (Vercel — existing + new)

```bash
# ── Database (existing) ─────────────────────────────────────
DATABASE_URL="postgresql://..."           # Neon connection string (pooled)
DIRECT_URL="postgresql://..."            # Neon direct connection (for migrations)

# ── Auth (existing) ─────────────────────────────────────────
BETTER_AUTH_SECRET="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
NEXT_PUBLIC_APP_URL="https://easyresume.app"

# ── Sentry (existing) ───────────────────────────────────────
NEXT_PUBLIC_SENTRY_DSN="..."
SENTRY_AUTH_TOKEN="..."

# ── NeatBoard: Internal Security ────────────────────────────
INTERNAL_SECRET="..."                    # 32+ char random string, shared with worker

# ── NeatBoard: Redis (Upstash) ──────────────────────────────
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."

# ── NeatBoard: Email (Resend) ───────────────────────────────
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="noreply@easyresume.app"

# ── NeatBoard: Stripe (Phase 2) ─────────────────────────────
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."

# Stripe Price IDs
STRIPE_PRICE_MONTHLY="price_..."
STRIPE_PRICE_ANNUAL="price_..."
```

### Scraper Worker (Railway)

```bash
# Database (same as app)
DATABASE_URL="postgresql://..."          # Neon pooled connection

# Redis (same as app)
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."

# Internal auth
INTERNAL_SECRET="..."                    # Same value as app

# Sentry (same DSN, different env tag)
SENTRY_DSN="..."
SENTRY_ENVIRONMENT="worker-production"

# Worker config
WORKER_CONCURRENCY="3"
SCRAPE_TIMEOUT_MS="30000"               # 30s per API request
```

---

## 3. Deployment Architecture

### Vercel (Next.js App) — Free Hobby Tier

```
main branch → auto-deploy to production (easyresume.app)
develop branch → auto-deploy to preview (dev.easyresume.app)
```

**Free tier limits to watch:**
- 100 GB bandwidth/month (sufficient for early users)
- Serverless function execution: 100 GB-hours/month
- Cron jobs: available on Hobby (1 cron job) — **Vercel Hobby only allows 1 cron**
  - Workaround for multiple crons: use a single `/api/internal/cron` endpoint that dispatches to scrape + match + reset based on time logic, OR upgrade to Pro when ready

**Vercel Config (`vercel.json`):**

```json
{
  "crons": [
    {
      "path": "/api/internal/cron",
      "schedule": "0 */6 * * *"
    }
  ]
}
```

> **Note:** Hobby plan supports only 1 cron job. The `/api/internal/cron` handler dispatches internally:
> - Every 6h: trigger scrape
> - Saturday 09:00: trigger match batch
> - 1st of month 00:00: trigger referral reset

**Key Vercel Settings:**
- Node.js version: 20.x
- Framework preset: Next.js
- Build command: `prisma generate && next build`
- Environment variables scoped to: Production, Preview, Development

**Swap to Vercel Pro ($20/mo) when:**
- Bandwidth exceeds 100 GB/month
- Need multiple independent cron schedules
- Need team collaboration features

### Railway (Scraper Worker) — Hobby Free Credit

- Free credit: $5/month (covers ~500 hours at 0.5 vCPU)
- Service type: Background Worker (no ingress port)
- Start command: `node dist/index.js`
- Auto-deploy on `main` branch push
- Railway auto-restarts on crash

**Free tier note:** At 0.5 vCPU the worker idles between scrape runs. $5 credit comfortably covers MVP scraping (1 run every 6h, ~2 min per run).

**Swap to Railway Pro ($20/mo) when:**
- Companies > 50 (scrape runs exceed $5 credit)
- OR migrate worker to Render Free tier (750 free hours/month on web services — may need keep-alive ping)

**Alternative free worker option:** Render
- Render Free web service: 750 hours/month free
- Caveat: spins down after 15 min inactivity (use Railway Hobby or keep-alive cron instead)

### Neon (PostgreSQL) — Free Tier

- Free: 0.5 GB storage, 1 project, 1 branch, shared compute
- Connection pooling via Neon's built-in pgBouncer (pooled connection string for app)
- Direct URL for Prisma migrations only
- Scale-to-zero: compute pauses after 5 min inactivity (cold start ~1s — acceptable for MVP)
- No automated backups on free tier — export manually weekly via `pg_dump`

**Free tier limits to watch:**
- 0.5 GB storage: holds ~500k–1M job records before hitting limit. Monitor with `SELECT pg_database_size('neondb')`
- Compute hours: ~191 hours/month on free plan

**Swap to Neon Launch ($19/mo) when:**
- Storage approaches 400 MB (80% of limit)
- Need point-in-time recovery / automated backups
- Need a read replica for search query isolation

---

## 4. CI/CD Pipeline

```
Push to develop branch:
  → GitHub Actions: lint, type-check, unit tests
  → Vercel preview deployment
  → Preview URL posted to PR

Push to main branch:
  → GitHub Actions: lint, type-check, unit tests, integration tests
  → Vercel production deployment
  → Railway worker deployment
  → Sentry source map upload
```

### GitHub Actions Workflow (`.github/workflows/ci.yml`)

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test:unit
      
  # Integration tests only on main
  integration:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    needs: check
    env:
      DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
      UPSTASH_REDIS_REST_URL: ${{ secrets.TEST_UPSTASH_URL }}
      UPSTASH_REDIS_REST_TOKEN: ${{ secrets.TEST_UPSTASH_TOKEN }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npx prisma migrate deploy
      - run: npm run test:integration
```

---

## 5. Database Migration Runbook

### Running Migrations in Production

```bash
# Always apply migrations via Vercel build step
# prisma.config.ts handles migration on build

# Manual migration (emergency only):
npx prisma migrate deploy --schema=./prisma/schema.prisma

# Generate Prisma client after schema change:
npx prisma generate
```

### Creating New NeatBoard Migration

```bash
# 1. Edit schema.prisma with new models/fields
# 2. Create migration file:
npx prisma migrate dev --name neatboard_phase1

# 3. If FTS column needed, add raw SQL to the migration file:
# prisma/migrations/[timestamp]_neatboard_phase1/migration.sql
# Append manually:
# ALTER TABLE jobs ADD COLUMN IF NOT EXISTS ...
# CREATE INDEX IF NOT EXISTS ...

# 4. Commit migration file with schema changes
```

---

## 6. Monitoring and Alerting

### Sentry Configuration (extended)

All NeatBoard routes and Server Actions are covered by existing Sentry setup.

Additional manual instrumentation for:
- `scrapeJob` Sentry transactions (in worker)
- `matchCandidates` Sentry transactions
- Stripe webhook processing

### Key Operational Metrics to Monitor

| Metric | Tool | Alert |
|--------|------|-------|
| API error rate > 1% | Sentry | Slack/email |
| Search p95 latency > 2s | Vercel Analytics | Dashboard |
| Scrape success rate < 90% | ScrapeLog + Sentry | Immediate |
| Worker crash/restart | Railway metrics | Immediate |
| Queue depth > 100 | Upstash console | Slack |
| DB connections near limit | Neon console | Dashboard |
| Stripe webhook failure | Stripe dashboard | Email |

### Scrape Health Check (Manual)

To verify scraper health, check:
```
/admin/scrape → view last 10 runs per company
Filter by status = FAILED for attention items
```

---

## 7. Secrets Management

| Where | How |
|-------|-----|
| Vercel | Environment Variables in Vercel dashboard (scoped per env) |
| Railway | Service Variables in Railway dashboard |
| Local dev | `.env.local` file (gitignored) |
| GitHub Actions | Repository secrets |
| Rotation | Rotate INTERNAL_SECRET and DB password quarterly |

**Never commit** `.env`, `.env.local`, or any file containing real secrets.

---

## 8. Local Development Setup

```bash
# 1. Clone repo (existing EasyResume + NeatBoard additions)
git clone <repo>
cd easyresume

# 2. Install dependencies
npm install

# 3. Copy env file
cp .env.example .env.local
# Fill in: DATABASE_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
# For NeatBoard: INTERNAL_SECRET, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN

# 4. Run migrations (includes NeatBoard tables)
npx prisma migrate dev

# 5. Seed database (domains + companies)
npx prisma db seed

# 6. Start Next.js app
npm run dev

# 7. (Optional) Start scraper worker locally
cd scraper-worker
cp .env.example .env.local
npm install
npm run dev
```

---

## 9. Rollback Strategy

| Scenario | Rollback Action |
|----------|----------------|
| Bad Vercel deploy | Revert to previous Vercel deployment (1 click in dashboard) |
| Bad DB migration | Prisma does not have automatic rollback — write reverse migration manually |
| Worker deploy breaks scraping | Redeploy previous Railway service version |
| Stripe config error | Disable Stripe routes via feature flag env var |

**Feature Flags (environment-variable based):**

```bash
# Disable NeatBoard referral features without code deploy:
FEATURE_REFERRALS_ENABLED="false"

# Disable Stripe payments:
FEATURE_PAYMENTS_ENABLED="false"

# Maintenance mode for board:
FEATURE_BOARD_MAINTENANCE="true"
```

These are checked in layout/middleware to gracefully disable features.

---

## 10. Cost Estimate (Monthly)

> **Policy: Free Tier First.** Run at $0 until a free tier limit is actually hit. Upgrade only the specific service that hits its ceiling — don't upgrade everything at once.

### Current Plan (Phase 0–1 Launch)

| Service | Free Tier Plan | Monthly Cost | Hard Limit to Watch |
|---------|---------------|-------------|---------------------|
| Vercel | Hobby (free) | $0 | 100 GB bandwidth |
| Neon | Free (0.5 GB) | $0 | 0.5 GB storage |
| Upstash Redis | Free (10k cmds/day, 256 MB) | $0 | 10,000 commands/day |
| Railway (Worker) | Hobby ($5 free credit/mo) | $0–5 | $5 credit exhaustion |
| Resend (Email) | Free (3,000/mo, 100/day) | $0 | 100 emails/day |
| Sentry | Free (5,000 errors/mo) | $0 | 5,000 error events |
| Stripe | No monthly fee | $0 | Phase 2 only |
| GitHub Actions | Free (2,000 min/mo) | $0 | 2,000 CI minutes |
| **Total (Phase 1)** | **All free tiers** | **$0–5/mo** | |

### Upgrade Triggers

Upgrade a service **only when its specific limit is hit** — log these as tasks in GitHub Issues when they occur:

| Service | Upgrade To | Cost | When to Pull the Trigger |
|---------|-----------|------|--------------------------|
| Vercel | Pro | $20/mo | Bandwidth > 80 GB/mo consistently |
| Neon | Launch | $19/mo | DB size > 400 MB (80% of 0.5 GB) |
| Upstash | Pay-as-you-go | ~$5–15/mo | Queue jobs failing due to rate limit |
| Railway | Pro | $20/mo | Scraper credit exhausted mid-month |
| Resend | Pro | $20/mo | Email sending blocked by daily cap |
| Sentry | Team | $26/mo | Error budget consumed before month end |
| Stripe | n/a | 2.9%+30¢/txn | Phase 2 launch (no upgrade, just activate) |

### Phase 2 Revenue Projection (for planning only)

| Service | Paid Plan | Monthly Cost | Assumed at |
|---------|-----------|-------------|------------|
| Vercel | Pro | $20 | 1,000+ active users |
| Neon | Launch | $19 | 500k+ job records |
| Upstash | Pay-as-you-go | ~$10 | Active queue usage |
| Railway | Hobby (still free credit) | $0–5 | |
| Resend | Pro | $20 | >3k notification emails |
| **Total (Phase 2)** | | **~$70–80/mo** | |
