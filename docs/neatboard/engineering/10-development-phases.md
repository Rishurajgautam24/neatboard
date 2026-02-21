# 10 — Development Phases and Sprint Plan

> Phased build plan for NeatBoard integrated into EasyResume. Each phase is shippable independently. Phases are time-boxed with clear exit criteria.

---

## Overview

| Phase | Name | Duration | Deliverable |
|-------|------|----------|------------|
| 0 | Foundation & Setup | Week 1 | DB migration, env, middleware, shared layout |
| 1 | Job Discovery MVP | Weeks 2–5 | Scraper + job listing + search + save |
| 2 | Application Tracker | Weeks 6–7 | Kanban pipeline + resume linking |
| 3 | Referral Marketplace | Weeks 8–12 | Referrer flow + payments + notifications |
| 4 | Integration & Polish | Weeks 13–14 | Cross-product linking + hardening |
| 5 | Scale & Enhance | Weeks 15–18 | Caching, more ATS, admin analytics, ML scoring |

---

## Phase 0 — Foundation & Setup (Week 1)

**Goal:** All infrastructure in place. Nothing user-visible yet.

### Tasks

- [ ] **DB Migration**: Write `20260218_neatboard_init` Prisma migration with all Phase 1 + Phase 2 tables (Jobs, Companies, AllowedDomains, Applications, SavedJobs, ScrapeLogs)
- [ ] **User Model Extension**: Add `domain`, `neatboardRole`, `subscriptionStatus`, `onboardingCompleted` fields to User
- [ ] **FTS Migration**: Write raw SQL migration adding `search_vector` tsvector column + GIN index to jobs table
- [ ] **Seed Data**: Add initial `AllowedDomains`, 5–10 `Companies` with real ATS identifiers (Greenhouse/Lever)
- [ ] **Middleware Extension**: Update `middleware.ts` for `/board/*` and `/admin/*` route protection
- [ ] **Board Layout**: Create `src/app/(board)/layout.tsx` with NeatBoard shell (sidebar stub, domain guard)
- [ ] **Admin Layout**: Create `src/app/(admin)/layout.tsx` with ADMIN role guard
- [ ] **Environment**: Add `INTERNAL_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` to env

### Exit Criteria
- Migration runs cleanly: `prisma migrate deploy`
- Visiting `/board/jobs` with valid domain session: no error (empty state OK)
- Visiting `/board/jobs` without auth (for public job): no redirect error
- Visiting `/admin` without ADMIN role: correctly redirected

---

## Phase 1 — Job Discovery MVP (Weeks 2–5)

**Goal:** Users can browse, search, filter, and save jobs. Scraper runs automatically.

### Week 2: Scraper Worker

- [ ] Initialize `scraper-worker/` Node.js TypeScript project
- [ ] Upstash BullMQ queue setup
- [ ] Greenhouse adapter (`fetchJobs`, response mapping)
- [ ] Lever adapter (`fetchJobs`, response mapping)
- [ ] Normalization pipeline (employment type, location type, experience level, HTML strip)
- [ ] Deduplication hash + Prisma upsert
- [ ] Mark inactive jobs logic
- [ ] ScrapeLog create/update
- [ ] `POST /api/internal/scrape` route handler (queue trigger)
- [ ] Vercel Cron config (every 6 hours)
- [ ] Deploy worker to Railway

**Exit:** Scraper runs manually via `/api/internal/scrape` and inserts jobs into DB

### Week 3: Job Listing and Detail Pages

- [ ] `job.service.ts`: `searchJobs()`, `getJob()` with FTS and filters
- [ ] `GET /api/board/jobs` route with pagination
- [ ] `GET /api/board/jobs/[jobId]` route
- [ ] `JobCard` component
- [ ] `JobList` component (paginated grid)
- [ ] `JobSearchBar` component
- [ ] `JobFilters` component (location, type, level, date, company)
- [ ] `/board/jobs/page.tsx` (ISR, 30-min revalidation)
- [ ] `/board/jobs/[jobId]/page.tsx` (SSR)
- [ ] URL param sync for search state
- [ ] Empty state handling
- [ ] Mobile responsive layout

**Exit:** Can browse jobs, search by keyword, filter by type/location, open detail page

### Week 4: Save Jobs Feature

- [ ] `SavedJob` service methods
- [ ] `POST /api/board/jobs/[jobId]/save` and `DELETE` routes
- [ ] `saveJob` / `unsaveJob` Server Actions
- [ ] `SaveJobButton` component (toggle, optimistic UI)
- [ ] `/board/saved/page.tsx` — saved jobs list
- [ ] `GET /api/board/saved` route
- [ ] Unauthenticated save → redirect to login with return URL

**Exit:** Authenticated user can save/unsave jobs, view saved list

### Week 5: Polish and Performance

- [ ] Add Redis caching to search results (60s TTL)
- [ ] Rate limiting on search endpoint
- [ ] `ScrapeLog` admin page at `/admin/scrape` (view last runs)
- [ ] Admin company seeder script (seed 10+ real companies)
- [ ] Run scraper for all seeded companies, verify 1,000+ jobs
- [ ] Performance test: search latency < 2s under load
- [ ] NeatBoard navigation update in main app header
- [ ] Board onboarding modal (first-time visit)

**Exit Criteria (Phase 1 complete):**
- ✅ 1,000+ real jobs in database from ≥ 10 companies
- ✅ Search returns results in < 2 seconds
- ✅ Filters work correctly (combinable)
- ✅ Save/unsave persists correctly
- ✅ Scraper runs via cron without manual intervention
- ✅ Mobile responsive

---

## Phase 2 — Application Tracker (Weeks 6–7)

**Goal:** Users can log applications, track pipeline stages, and link resume versions.

### Week 6: Core Tracker

- [ ] `application.service.ts`: `createApplication()`, `updateApplication()`, `deleteApplication()`, `getApplications()`
- [ ] `ApplicationStageHistory` recording on every stage change
- [ ] `POST /api/board/applications` route
- [ ] `GET /api/board/applications` route (with stage counts)
- [ ] `PATCH /api/board/applications/[appId]` route
- [ ] `DELETE /api/board/applications/[appId]` route
- [ ] `createApplication`, `updateApplicationStage` Server Actions
- [ ] `ApplicationKanban` component (6 stage columns)
- [ ] `ApplicationCard` component
- [ ] `StageColumn` component
- [ ] `/board/tracker/page.tsx` (CSR with React Query)
- [ ] "Add to Tracker" button on job detail page

**Exit:** User can add job to tracker, see it in kanban, move between stages

### Week 7: Tracker Polish and Resume Linking

- [ ] `ApplicationDetail` drawer/panel with full context
- [ ] Notes autosave (2s debounce, matches EasyResume pattern)
- [ ] Follow-up date setting
- [ ] Stage change history view (`GET /api/board/applications/[appId]/history`)
- [ ] `ResumeVersionLinker` component — select from user's EasyResume versions
- [ ] `linkResumeVersion` Server Action
- [ ] Manual application add form (title, company, URL, date)
- [ ] "Tailor resume for this job" button on job detail → creates EasyResume version with job description prefilled
- [ ] Mobile: swipe-to-move stage or dropdown selector

**Exit Criteria (Phase 2 complete):**
- ✅ User can log application from job detail page (1 click)
- ✅ User can manually add applications for external jobs
- ✅ Stage changes recorded with timestamps
- ✅ Notes autosave works
- ✅ Resume version linked and navigable
- ✅ "Tailor resume" → opens editor prefilled

---

## Phase 3 — Referral Marketplace (Weeks 8–12)

**Goal:** Verified referrers can list criteria; candidates can discover, request, and pay for referrals.

### Week 8: Referrer Registration + Admin Verification

- [ ] `ReferrerProfile` service: `createProfile()`, `updateCriteria()`, `activateProfile()`, `rejectProfile()`
- [ ] `POST /api/board/referrer/register` route
- [ ] `PATCH /api/board/referrer/profile` route
- [ ] `PATCH /api/board/referrer/availability` route
- [ ] `registerAsReferrer` Server Action
- [ ] `ReferrerProfileForm` component
- [ ] "Become a Referrer" entry point in profile settings
- [ ] `GET /api/admin/referrers` route (verification queue)
- [ ] `POST /api/admin/referrers/[profileId]/verify` route
- [ ] `verifyReferrer` admin Server Action
- [ ] `/admin/referrers/page.tsx` — verification queue UI
- [ ] Email notifications: submission confirmation, approval, rejection

**Exit:** Admin can approve referrers; approved referrers are active in system

### Week 9: Referrer Directory + Candidate Discovery

- [ ] `GET /api/board/referrals` route with filters
- [ ] `ReferrerCard` component (no identity revealed)
- [ ] `ReferrerDirectory` component
- [ ] `/board/referrals/page.tsx` (SSR + client filter)
- [ ] `/board/referrals/[referrerId]/page.tsx` — profile detail
- [ ] Slot availability calculation (`monthlyLimit - referralsThisMonth`)

**Exit:** Candidates can browse and filter active referrers

### Week 10: Matching Engine

- [ ] Candidate profile form at `/board/profile` (skills, years experience)
- [ ] `POST /api/internal/match` route
- [ ] `scoreMatch()` scoring function
- [ ] `ReferralMatch` upsert logic
- [ ] Email notification template (Resend integration)
- [ ] Notification send on score ≥ 80
- [ ] Weekly batch cron configuration
- [ ] Monthly limit reset cron
- [ ] Anti-spam limits (max 3 notifications/candidate/week)

**Exit:** Matching runs when referrer is approved; candidates receive email for score ≥ 80

### Week 11: Referral Request + Payment

- [ ] `ReferralRequest` service: `createRequest()`, `respondToRequest()`
- [ ] `POST /api/board/referrals/request` route (check premium/free)
- [ ] `POST /api/board/referrals/checkout` route (Stripe Checkout)
- [ ] `POST /api/webhooks/stripe` webhook handler
- [ ] Stripe `checkout.session.completed` → activate referral request
- [ ] `ReferralRequestForm` component
- [ ] `/board/pricing/page.tsx` — plan comparison
- [ ] Stripe subscription create/cancel flow

**Exit:** Free user can pay for referral; premium user bypasses payment; both get connected

### Week 12: Referral Tracking and Polish

- [ ] `GET /api/board/referrals/my-requests` route
- [ ] Referral status tracking section in tracker
- [ ] `PATCH /api/board/referrals/requests/[requestId]/respond` route (referrer accept/decline)
- [ ] Contact info reveal on ACCEPT
- [ ] Referrer dashboard: view incoming requests, manage criteria
- [ ] `ReferralStatusBadge` component
- [ ] Dispute placeholder (admin notes)
- [ ] E2E test suite for referral flow (Playwright)

**Exit Criteria (Phase 3 complete):**
- ✅ Full referral request → payment → connection flow works
- ✅ Premium subscription bypasses payment
- ✅ Matching engine runs automatically on referrer approval
- ✅ Candidate receives notification email
- ✅ Referrer can accept/decline requests
- ✅ Monthly limits enforced and reset correctly

---

## Phase 4 — Integration & Hardening (Weeks 13–14)

**Goal:** Cross-product experience polished. System production-hardened.

- [ ] Deep linking: EasyResume version editor → "Apply to this job" picker
- [ ] Deep linking: NeatBoard job detail → "Build resume for this job" → prefilled editor
- [ ] "My Applications" view from EasyResume dashboard for a specific resume
- [ ] EasyResume landing page update mentioning NeatBoard
- [ ] Domain access denied page (design + copy)
- [ ] Full Sentry error coverage for all new routes
- [ ] Load testing: 100 concurrent users on search
- [ ] Accessibility audit (a11y) on all NeatBoard pages
- [ ] SEO: meta tags and OG images for job listing + job detail pages
- [ ] Sitemap update to include `/board/jobs`

---

## Phase 5 — Scale & Enhance (Weeks 15–18)

**Goal:** Higher quality data, admin tooling, and performance at scale.

- [ ] Workday adapter (company-by-company)
- [ ] Ashby adapter
- [ ] Admin analytics: scrape health dashboard, job volume by company
- [ ] Redis caching coverage expansion (company list, referrer directory)
- [ ] Database: add Neon read replica for search queries
- [ ] Cursor-based pagination (replace offset for large datasets)
- [ ] ML scoring upgrade (Phase 3 matching engine plan)
- [ ] Job alert subscriptions ("notify me when [Company] posts [Role]")
- [ ] Application tracker CSV export

---

## Definition of MVP Launch Readiness

The product is ready to launch (Phase 1 + 2 complete) when:

| Criterion | Requirement |
|-----------|-------------|
| Jobs in database | ≥ 10,000 active jobs |
| Companies integrated | ≥ 10 companies |
| Scraper stability | 7 consecutive days scrape success rate ≥ 90% |
| Search latency | p95 < 2 seconds |
| Auth integrity | Zero unauthorized access incidents |
| Application tracker | Create, move, delete all working |
| Mobile | Fully usable on 375px viewport |
| Error monitoring | Sentry configured, zero uncaught errors in 48h |
