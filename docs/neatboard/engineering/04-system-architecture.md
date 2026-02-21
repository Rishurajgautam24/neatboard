# 04 — System Architecture

> NeatBoard runs as a module inside the EasyResume Next.js monorepo. It extends the existing architecture with an async scraping layer, a background worker service, and an optional matching engine. Same database. Same auth. New domain logic.

---

## 1. Design Principles

| Principle | Meaning |
|-----------|---------|
| **Extend, don't fork** | NeatBoard adds modules to the existing codebase, never duplicates infrastructure |
| **Shared auth & DB** | Same Better Auth session, same PostgreSQL instance on Neon |
| **Async by default** | All scraping and matching runs outside the request/response cycle |
| **Read-optimized** | Job discovery is 95% reads — indexes and caching are first-class |
| **Modular boundaries** | NeatBoard modules follow the same isolation rules as EasyResume modules |
| **Serverless-first** | Vercel handles frontend + API; Railway handles stateful worker |

---

## 2. High-Level Architecture

```
┌──────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                   │
│                                                          │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐  │
│  │  Jobs   │  │  Tracker │  │Referrals │  │  Admin  │  │
│  │Listing  │  │ Kanban   │  │Directory │  │  Panel  │  │
│  └────┬────┘  └────┬─────┘  └────┬─────┘  └────┬────┘  │
│       └────────────┴─────────────┴──────────────┘       │
│                          │ Server Actions / Fetch         │
└──────────────────────────┼───────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼───────────────────────────────┐
│                    NEXT.JS ON VERCEL                      │
│                                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │                  API Layer                        │    │
│  │   Route Handlers: /api/board/*                    │    │
│  │   Server Actions: job.actions.ts, app.actions.ts  │    │
│  │   Internal Routes: /api/internal/scrape           │    │
│  └────────────────────┬────────────────────────────┘    │
│                       │                                  │
│  ┌────────────────────▼────────────────────────────┐    │
│  │               NeatBoard Domain Modules            │    │
│  │                                                  │    │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────┐   │    │
│  │  │   job    │ │  company │ │  application   │   │    │
│  │  └──────────┘ └──────────┘ └────────────────┘   │    │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────┐   │    │
│  │  │ referral │ │  domain  │ │   matching     │   │    │
│  │  └──────────┘ └──────────┘ └────────────────┘   │    │
│  │                                                  │    │
│  │  (+ existing: auth, resume, version, template,   │    │
│  │   export, keyword)                               │    │
│  └────────────────────┬────────────────────────────┘    │
│                       │                                  │
│  ┌────────────────────▼────────────────────────────┐    │
│  │              Infrastructure Layer                 │    │
│  │   Prisma ORM → PostgreSQL (Neon)                  │    │
│  │   Upstash Redis (Queue + Rate Limiting + Cache)   │    │
│  └─────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              │                         │
     ┌────────▼────────┐    ┌───────────▼──────────┐
     │  SCRAPER WORKER │    │  MATCHING ENGINE      │
     │  (Railway)       │    │  (Railway / Inline)   │
     │                  │    │                       │
     │  Consumes queue  │    │  Runs post-onboarding │
     │  Fetches ATS APIs│    │  or cron trigger      │
     │  Normalizes      │    │  Scores candidates    │
     │  Deduplicates    │    │  Sends notifications  │
     │  Upserts DB      │    └───────────────────────┘
     └──────────────────┘
              │
     ┌────────▼────────┐
     │  EXTERNAL APIS  │
     │  Greenhouse API │
     │  Lever API      │
     │  (Workday soon) │
     └─────────────────┘
```

---

## 3. Module Responsibilities

| Module | Owns | Exposes |
|--------|------|---------|
| **job** | Job CRUD, search, dedup logic, full-text index | `searchJobs()`, `getJob()`, `upsertJobs()` |
| **company** | Company CRUD, ATS type config | `getCompanies()`, `getActiveCompanies()` |
| **application** | Application CRUD, stage transitions, history | `createApplication()`, `updateStage()`, `getApplications()` |
| **referral** | ReferrerProfile, ReferralRequest, matching logic | `createReferralRequest()`, `getReferrers()`, `matchCandidates()` |
| **domain** | AllowedDomain whitelist management | `isDomainAllowed()`, `addDomain()` |
| **matching** | Criteria-based candidate scoring | `scoreMatch()`, `notifyCandidates()` |

### Module Rules (same as EasyResume)

1. Modules do NOT import from each other — communicate through API/action layer
2. Each module is self-contained: service file, type definitions, Zod schemas
3. Database access only through Prisma within the module's service
4. No circular dependencies

---

## 4. Data Flow Patterns

### 4.1 Job Scraping Flow (Async)

```
[Vercel Cron or Admin Trigger]
        │
        ▼
POST /api/internal/scrape  (protected with INTERNAL_SECRET header)
        │
        ▼
Queue active companies → Upstash Redis (Bull queue)
        │
        ▼
Scraper Worker (Railway) consumes company_id
        │
        ├── Fetch ATS API (Greenhouse/Lever)
        ├── Normalize job fields
        ├── Generate SHA-256 hash(title+company+location)
        ├── Bulk upsert via Prisma (insert or update)
        └── Mark stale jobs inactive
```

### 4.2 Job Search Flow

```
User types in search box → debounce → server fetch
        │
        ▼
GET /api/board/jobs?q=keyword&location=NYC&type=full-time&page=1
        │
        ├── Check Redis cache (key: search:hash(params))
        │   └── Cache HIT → return cached results (TTL 60s)
        │
        └── Cache MISS:
            ├── Build Prisma query with FTS + filters
            ├── Execute against PostgreSQL (GIN-indexed tsvector)
            ├── Store result in Redis cache
            └── Return paginated results
```

### 4.3 Application Tracking Flow

```
User clicks "Add to Tracker" on job detail page
        │
        ▼
Server Action: createApplication(jobId, userId)
        │
        ├── createApplication() in application module
        ├── Insert with stage = APPLIED, appliedDate = now()
        └── Return application → optimistic UI update
```

### 4.4 Referral Matching Flow (Phase 2)

```
New referrer approved by admin
        │
        ▼
Server Action: activateReferrer(referrerProfileId)
        │
        ▼
POST /api/internal/match (background trigger)
        │
        ├── Fetch referrer criteria (skills, experience range)
        ├── Query candidates with matching profile attributes
        ├── Score each candidate (0–100)
        ├── For score ≥ 80: insert ReferralMatch, send notification
        └── For score < 80: queue in weekly digest batch
```

### 4.5 Referral Request Payment Flow (Phase 2)

```
Candidate clicks "Request Referral"
        │
        ├── Premium user? → Skip payment → createReferralRequest()
        │
        └── Free user?
            ├── POST /api/board/referrals/checkout
            ├── Stripe Checkout session created
            ├── Redirect to Stripe hosted page
            ├── Payment success webhook → POST /api/webhooks/stripe
            │   ├── Validate stripe signature
            │   ├── createReferralRequest() with payment_status = COMPLETED
            │   └── Notify referrer + candidate
            └── Payment failure → user returned with error state
```

---

## 5. Rendering Strategy by Page

| Page | Strategy | Reason |
|------|----------|--------|
| `/board/jobs` | ISR (revalidate every 30 min) | Jobs change infrequently; SEO important |
| `/board/jobs/[jobId]` | SSR (dynamic) | Job detail must be current; no stale data |
| `/board/saved` | SSR | User-specific, must be fresh |
| `/board/tracker` | CSR (React Query) | Real-time drag interactions, personal data |
| `/board/referrals` | SSR + client filter | Initial load via SSR, filter client-side |
| `/admin/*` | SSR | Sensitive admin data, server-guarded |

---

## 6. Caching Strategy

| Cache Target | Where | TTL | Key Pattern |
|-------------|-------|-----|-------------|
| Job search results | Upstash Redis | 60 seconds | `search:hash(q+filters+page)` |
| Job listing (no filters) | Upstash Redis | 5 minutes | `board:jobs:page:{n}` |
| Company list | Upstash Redis | 1 hour | `board:companies` |
| Scrape lock (dedup) | Upstash Redis | 10 minutes | `scrape:lock:{companyId}` |

Next.js ISR handles page-level HTML caching separately.

---

## 7. Rate Limiting

Applied via Upstash Rate Limiter middleware:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `GET /api/board/jobs` | 60 requests | per minute per IP |
| `GET /api/board/jobs/search` | 30 requests | per minute per IP |
| `POST /api/board/referrals/checkout` | 5 requests | per minute per user |
| `POST /api/internal/scrape` | Blocked unless INTERNAL_SECRET header correct | — |

---

## 8. Background Worker Architecture

The scraper worker is a standalone Node.js service deployed on Railway.

```
Worker Service
├── src/
│   ├── index.ts          ← Entry point, starts queue consumer
│   ├── queue.ts          ← Upstash Bull queue connection
│   ├── worker.ts         ← Main job processor
│   ├── adapters/
│   │   ├── greenhouse.ts ← Greenhouse API fetcher + normalizer
│   │   ├── lever.ts      ← Lever API fetcher + normalizer
│   │   └── base.ts       ← Shared adapter interface
│   ├── normalizer.ts     ← Unified job normalization
│   ├── dedup.ts          ← Hash generation + upsert
│   └── db.ts             ← Prisma client (same DATABASE_URL)
```

The worker connects to the **same database** as the Next.js app. No separate database.

---

## 9. Error Handling and Resilience

| Scenario | Behavior |
|----------|----------|
| ATS API returns 5xx | Retry 3x with exponential backoff (2s, 4s, 8s), then dead-letter |
| ATS API returns 429 | Back off for 60 seconds, retry |
| Partial scrape (some jobs fail) | Continue processing remaining, log failures per job |
| Database write fails | Retry 2x, then log + skip (do not crash worker) |
| Mark-inactive step fails | Log warning, do not block future scrapes |
| Stripe webhook fails | Stripe auto-retries; idempotency key prevents double-processing |
| Redis unavailable | Fall through to DB query (no cache penalty, just slower) |

---

## 10. Security Architecture

| Concern | Implementation |
|---------|----------------|
| Authentication | Better Auth (existing), Google OAuth, JWT in HTTP-only cookie |
| Domain restriction | Checked at middleware level for `/board/*` routes |
| Admin access | ADMIN role check in layout + middleware |
| Internal APIs | `x-internal-secret` header required; secret never exposed to client |
| Stripe webhooks | Signature validation with `STRIPE_WEBHOOK_SECRET` |
| Referrer identity | Hidden from candidates until referral request is accepted |
| Rate limiting | Upstash on sensitive endpoints |

---

## 11. Monitoring and Observability

| What | Tool | Alert Threshold |
|------|------|----------------|
| Application errors | Sentry (existing) | Any uncaught exception |
| Scrape success rate | Custom logs + Sentry | < 90% success in last run |
| Job count per company | Logged per scrape run | 0 new jobs after expected window |
| Search latency | Vercel analytics + Sentry perf | > 2 seconds p95 |
| Queue depth | Upstash dashboard | > 100 pending jobs (backlog) |
| Worker health | Railway health checks | Crash restart alert |

---

## 12. Scalability Path

### Current (MVP): Single DB Instance, Single Worker
- PostgreSQL on Neon (1 primary)
- 1 Railway worker instance
- Redis via Upstash (managed)

### Phase 2: Read Replica + Caching Layer
- Add Neon read replica
- Route search queries to replica
- Expand Redis caching coverage

### Phase 3: Worker Scaling
- If companies > 100: increase Railway worker replicas
- Queue auto-distributes work with concurrency = 3 per worker

### Phase 4: Search Upgrade
- If Postgres FTS insufficient: migrate to Meilisearch (self-hosted on Railway) or Algolia
- Existing query interface abstracted enough to swap
