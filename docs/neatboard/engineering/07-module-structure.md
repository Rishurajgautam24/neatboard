# 07 — Module Structure and Monorepo Integration

> NeatBoard is built inside the existing EasyResume Next.js codebase. This document defines exactly where every new file lives, how modules are organized, and how NeatBoard integrates without disrupting the existing product.

---

## 1. Guiding Rules

1. **Zero disruption to EasyResume** — No existing file is deleted or broken. New code is additive.
2. **Mirror EasyResume's module pattern** — Same `src/modules/[name]/` structure with `service.ts`, `types.ts`, `schema.ts`
3. **Route group isolation** — NeatBoard gets its own `(board)` route group with its own layout
4. **No cross-module imports** — Modules communicate through the Server Actions / API layer only
5. **Shared infrastructure** — DB, auth, utils, and config are shared with EasyResume. No duplication.

---

## 2. Full Directory Structure (Delta View)

Below shows only what is **added or changed**. Existing structure is unchanged.

```
src/
├── app/
│   ├── (auth)/                           ← existing, no changes
│   ├── (dashboard)/                      ← existing, no changes
│   ├── (editor)/                         ← existing, no changes
│   │
│   ├── (board)/                          ← NEW: NeatBoard route group
│   │   ├── layout.tsx                    ← NeatBoard shell (sidebar, breadcrumbs, domain guard)
│   │   └── board/
│   │       ├── page.tsx                  ← Redirect to /board/jobs
│   │       ├── onboarding/
│   │       │   └── page.tsx              ← First-time NeatBoard welcome
│   │       ├── jobs/
│   │       │   ├── page.tsx              ← Job listing (ISR)
│   │       │   └── [jobId]/
│   │       │       └── page.tsx          ← Job detail (SSR)
│   │       ├── saved/
│   │       │   └── page.tsx              ← Saved jobs list
│   │       ├── tracker/
│   │       │   ├── page.tsx              ← Application Kanban
│   │       │   └── [appId]/
│   │       │       └── page.tsx          ← Application detail (drawer or full page)
│   │       ├── referrals/
│   │       │   ├── page.tsx              ← Referrer directory
│   │       │   └── [referrerId]/
│   │       │       └── page.tsx          ← Referrer profile + request flow
│   │       └── pricing/
│   │           └── page.tsx              ← Subscription plans
│   │
│   ├── (admin)/                          ← NEW: Admin route group
│   │   ├── layout.tsx                    ← Admin shell (ADMIN role guard)
│   │   └── admin/
│   │       ├── page.tsx                  ← Admin dashboard overview
│   │       ├── referrers/
│   │       │   └── page.tsx              ← Referrer verification queue
│   │       ├── companies/
│   │       │   └── page.tsx              ← Company management
│   │       ├── scrape/
│   │       │   └── page.tsx              ← Scrape control panel
│   │       └── domains/
│   │           └── page.tsx              ← Domain whitelist manager
│   │
│   └── api/
│       ├── board/                        ← NEW: NeatBoard API routes
│       │   ├── jobs/
│       │   │   ├── route.ts              ← GET /api/board/jobs
│       │   │   └── [jobId]/
│       │   │       ├── route.ts          ← GET /api/board/jobs/[jobId]
│       │   │       └── save/
│       │   │           └── route.ts      ← POST/DELETE save
│       │   ├── saved/
│       │   │   └── route.ts              ← GET /api/board/saved
│       │   ├── applications/
│       │   │   ├── route.ts              ← GET all, POST create
│       │   │   └── [appId]/
│       │   │       ├── route.ts          ← PATCH, DELETE
│       │   │       └── history/
│       │   │           └── route.ts      ← GET stage history
│       │   ├── companies/
│       │   │   └── route.ts              ← GET companies for filters
│       │   └── referrals/                ← Phase 2
│       │       ├── route.ts
│       │       ├── request/
│       │       │   └── route.ts
│       │       ├── checkout/
│       │       │   └── route.ts
│       │       └── my-requests/
│       │           └── route.ts
│       ├── admin/                        ← NEW: Admin API routes
│       │   ├── referrers/
│       │   │   ├── route.ts
│       │   │   └── [profileId]/
│       │   │       └── verify/
│       │   │           └── route.ts
│       │   ├── companies/
│       │   │   └── route.ts
│       │   └── domains/
│       │       └── route.ts
│       ├── internal/                     ← NEW: Internal worker APIs
│       │   ├── scrape/
│       │   │   └── route.ts
│       │   └── match/
│       │       └── route.ts
│       └── webhooks/
│           └── stripe/
│               └── route.ts             ← NEW: Stripe webhook handler
│
├── actions/
│   ├── auth.actions.ts                  ← existing, no changes
│   ├── resume.actions.ts                ← existing, no changes
│   ├── version.actions.ts               ← existing, no changes
│   ├── job.actions.ts                   ← NEW: saveJob, unsaveJob
│   ├── application.actions.ts           ← NEW: createApplication, updateStage, etc.
│   ├── referral.actions.ts              ← NEW (Phase 2)
│   └── admin.actions.ts                 ← NEW: admin mutations
│
├── modules/
│   ├── auth/                            ← existing
│   ├── export/                          ← existing
│   ├── keyword/                         ← existing
│   ├── resume/                          ← existing
│   ├── template/                        ← existing
│   ├── version/                         ← existing
│   │
│   ├── job/                             ← NEW
│   │   ├── job.service.ts               ← searchJobs, getJob, upsertJobs, markInactive
│   │   ├── job.types.ts                 ← JobCard, JobDetail, JobFilters
│   │   └── job.schema.ts                ← Zod schemas for validation
│   │
│   ├── company/                         ← NEW
│   │   ├── company.service.ts           ← getCompanies, getActiveCompanies, createCompany
│   │   ├── company.types.ts
│   │   └── company.schema.ts
│   │
│   ├── application/                     ← NEW
│   │   ├── application.service.ts       ← createApplication, updateStage, getApplications
│   │   ├── application.types.ts
│   │   └── application.schema.ts
│   │
│   ├── domain/                          ← NEW
│   │   ├── domain.service.ts            ← isDomainAllowed, addDomain, listDomains
│   │   ├── domain.types.ts
│   │   └── domain.schema.ts
│   │
│   ├── referral/                        ← NEW (Phase 2)
│   │   ├── referral.service.ts          ← createRequest, respondToRequest, getReferrers
│   │   ├── referrer-profile.service.ts  ← createProfile, updateCriteria, verifyProfile
│   │   ├── referral.types.ts
│   │   └── referral.schema.ts
│   │
│   └── scraper/                         ← NEW (used by worker, can import types in main app)
│       ├── scraper.types.ts             ← Normalized job interface, ATS adapter interface
│       └── scraper.schema.ts            ← Shared validation schemas
│
├── components/
│   ├── dashboard/                       ← existing
│   ├── editor/                          ← existing
│   ├── landing/                         ← existing (update to mention NeatBoard)
│   ├── layout/                          ← existing
│   ├── profile/                         ← existing
│   ├── templates/                       ← existing
│   ├── ui/                              ← existing (shadcn components, shared)
│   │
│   └── board/                           ← NEW: All NeatBoard UI components
│       ├── layout/
│       │   ├── BoardSidebar.tsx
│       │   ├── BoardTopBar.tsx
│       │   └── BoardBreadcrumb.tsx
│       ├── jobs/
│       │   ├── JobCard.tsx
│       │   ├── JobList.tsx
│       │   ├── JobFilters.tsx
│       │   ├── JobSearchBar.tsx
│       │   ├── JobDetail.tsx
│       │   └── SaveJobButton.tsx
│       ├── tracker/
│       │   ├── ApplicationKanban.tsx
│       │   ├── ApplicationCard.tsx
│       │   ├── ApplicationDetail.tsx
│       │   ├── StageColumn.tsx
│       │   ├── AddApplicationForm.tsx
│       │   └── ResumeVersionLinker.tsx
│       ├── referrals/                   ← Phase 2
│       │   ├── ReferrerCard.tsx
│       │   ├── ReferrerDirectory.tsx
│       │   ├── ReferralRequestForm.tsx
│       │   ├── ReferralStatusBadge.tsx
│       │   └── ReferrerProfileForm.tsx
│       ├── admin/
│       │   ├── VerificationQueue.tsx
│       │   ├── CompanyManager.tsx
│       │   ├── ScrapeControl.tsx
│       │   └── DomainManager.tsx
│       └── shared/
│           ├── EmptyState.tsx
│           ├── DomainAccessDenied.tsx
│           └── BoardOnboarding.tsx
│
├── hooks/
│   ├── use-autosave.ts                  ← existing
│   ├── use-job-filters.ts               ← NEW: URL-synced filter state
│   ├── use-application-tracker.ts       ← NEW: Kanban drag state
│   └── use-board-navigation.ts          ← NEW: Active tab tracking
│
├── store/
│   ├── editor.store.ts                  ← existing
│   └── board.store.ts                   ← NEW: Board UI state (filters, active application)
│
└── types/
    ├── api.ts                           ← existing
    ├── auth.ts                          ← existing
    ├── resume.ts                        ← existing  
    ├── board.ts                         ← NEW: NeatBoard-specific type exports
    └── referral.ts                      ← NEW (Phase 2)
```

---

## 3. Scraper Worker (Separate Service)

The scraper is a **separate Node.js service** deployed on Railway. It shares the same `DATABASE_URL` and Prisma schema.

```
scraper-worker/   (sibling directory or separate repo)
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── index.ts              ← Start worker, connect to queue
    ├── queue.ts              ← Upstash Redis Bull queue setup
    ├── worker.ts             ← Main processor: consumes companyId from queue
    ├── db.ts                 ← Prisma client instance
    ├── dedup.ts              ← SHA-256 hash, upsert logic
    ├── normalizer.ts         ← Field normalization (title, location, employment type)
    ├── adapters/
    │   ├── index.ts          ← ATS router: routes companyId to correct adapter
    │   ├── base.adapter.ts   ← Shared interface: fetchJobs(company): RawJob[]
    │   ├── greenhouse.adapter.ts
    │   ├── lever.adapter.ts
    │   └── workday.adapter.ts (Phase 2)
    └── logger.ts             ← Structured log output (Sentry/console)
```

---

## 4. Module Interface Contracts

Each module exposes a clean service interface. No raw Prisma calls outside the module.

### `job.service.ts` interface
```typescript
export interface JobService {
  searchJobs(filters: JobFilters, userId?: string): Promise<{ jobs: JobCard[]; total: number }>
  getJob(jobId: string, userId?: string): Promise<JobDetail | null>
  upsertJobs(jobs: NormalizedJob[], companyId: string): Promise<{ inserted: number; updated: number }>
  markJobsInactive(companyId: string, activeExternalIds: string[]): Promise<number>
}
```

### `application.service.ts` interface
```typescript
export interface ApplicationService {
  getApplications(userId: string): Promise<{ applications: ApplicationSummary[]; counts: StageCounts }>
  createApplication(userId: string, data: CreateApplicationRequest): Promise<ApplicationSummary>
  updateApplication(userId: string, appId: string, data: UpdateApplicationRequest): Promise<ApplicationSummary>
  deleteApplication(userId: string, appId: string): Promise<void>
  getStageHistory(userId: string, appId: string): Promise<StageHistoryEntry[]>
}
```

### `domain.service.ts` interface
```typescript
export interface DomainService {
  isDomainAllowed(domain: string): Promise<boolean>
  addDomain(domain: string, label?: string): Promise<AllowedDomain>
  listDomains(): Promise<AllowedDomain[]>
  removeDomain(domainId: string): Promise<void>
}
```

---

## 5. Middleware Extension

```typescript
// middleware.ts (extend existing)
export const config = {
  matcher: [
    '/dashboard/:path*',        // existing
    '/editor/:path*',           // existing
    '/board/:path*',            // NEW: NeatBoard routes
    '/admin/:path*',            // NEW: Admin routes
    '/api/board/:path*',        // NEW: Board APIs
    '/api/admin/:path*',        // NEW: Admin APIs
  ]
}

// Logic flow in middleware:
// 1. Check auth session (existing Better Auth logic)
// 2. For /board/* and /api/board/*:
//    - If not authenticated AND route is protected (not /board/jobs, /board/pricing) → redirect /login
//    - If authenticated → check domain via domain.service.isDomainAllowed()
//    - If domain not allowed → redirect /board/access-denied
// 3. For /admin/* and /api/admin/*:
//    - If not ADMIN role → redirect /dashboard
```

---

## 6. Prisma Migration File Naming

Follow existing convention:
```
prisma/migrations/
├── 20260216184102_init/                    ← existing EasyResume
│   └── migration.sql
└── 20260218000000_neatboard_init/          ← NEW Phase 1 NeatBoard tables
    ├── migration.sql                       ← Prisma-generated schema migration
    └── fts_indexes.sql                     ← Manual: tsvector column + GIN index
```

---

## 7. Environment Variables Added

```bash
# Worker communication
INTERNAL_SECRET=<random 32+ char string>

# Upstash Redis (shared for queue + cache + rate limiting)
UPSTASH_REDIS_REST_URL=<from Upstash>
UPSTASH_REDIS_REST_TOKEN=<from Upstash>

# Stripe (Phase 2)
STRIPE_SECRET_KEY=<from Stripe dashboard>
STRIPE_WEBHOOK_SECRET=<from Stripe dashboard>
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<from Stripe dashboard>

# Scraper worker environment (deployed separately on Railway)
DATABASE_URL=<same Neon connection string>
UPSTASH_REDIS_REST_URL=<same as above>
UPSTASH_REDIS_REST_TOKEN=<same as above>
INTERNAL_SECRET=<same as above>
```
