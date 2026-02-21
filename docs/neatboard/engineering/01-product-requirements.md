# 01 — Product Requirements Document

> NeatBoard: Curated Job Discovery, Application Tracking, and Referral Marketplace
> Integrated as the primary product module within the EasyResume platform.

---

## 1. Product Vision

NeatBoard is the career intelligence layer built on top of EasyResume.

Where EasyResume helps users craft the perfect resume, NeatBoard helps them find the right jobs, track their applications, and get warm referrals at target companies — all in one seamless workflow.

**One platform. Build your resume. Find the job. Get referred. Track progress.**

---

## 2. Product Goal

Give domain-authorized job seekers a curated, high-quality job discovery experience with structured ATS-sourced listings, a personal application tracker, and a verified professional referral network.

**Primary success metric:** 40% of active users engage with at least 2 of the 3 pillars (job discovery, application tracking, referral) within their first 30 days.

---

## 3. Problem Statement

### Problem 1: Job Discovery is Broken

- Aggregators (Indeed, LinkedIn) surface noisy, duplicate, outdated listings
- No curation for domain-restricted audiences (e.g., students, bootcamp grads, specific cohorts)
- ATS data is fragmented — users lose track of where to apply

### Problem 2: Application Tracking is Fragmented

- Job seekers use spreadsheets, Notion docs, or memory
- No single source of truth for their job search pipeline
- No integration between the resume they built and the jobs they applied to

### Problem 3: Referrals are Hard to Access

- Referrals dramatically improve interview rates (5–10x vs. cold apply)
- Cold outreach on LinkedIn has low response rates
- No structured marketplace connecting verified internal referrers to qualified candidates

**NeatBoard solves all three in one integrated surface.**

---

## 4. Target Users

### 4.1 Primary User: Job Seeker (Candidate)

| Attribute | Description |
|-----------|-------------|
| **Domain** | Authorized domain (university, bootcamp, cohort, company alumni) |
| **Stage** | Early career to mid-level professional |
| **Behavior** | Applies to 10–40+ roles simultaneously |
| **Pain** | No curated source, no tracking, no warm intro path |
| **Goal** | Land interviews efficiently using platform advantages |

### 4.2 Secondary User: Referrer (Professional)

| Attribute | Description |
|-----------|-------------|
| **Role** | Currently employed professional at a target company |
| **Motivation** | Referral bonuses, alumni goodwill, community contribution |
| **Behavior** | Selective — wants only matching candidates |
| **Goal** | Refer 2–5 qualified people per month without inbox clutter |

### 4.3 Tertiary User: Platform Admin

- Manages company onboarding
- Verifies referrer accounts
- Monitors scraper health
- Reviews disputes and payments

---

## 5. Integration with EasyResume

NeatBoard is not a standalone app. It is a module integrated into the same Next.js codebase as EasyResume.

| EasyResume | NeatBoard |
|------------|-----------|
| Build resume | Discover jobs |
| Create versions | Track applications |
| Export PDF | Get referred |
| `/dashboard` | `/board` |

### EasyResume is Always Free

> **Non-negotiable product principle: EasyResume (the resume builder) is permanently free for all users. No paywalls, no feature gating, no premium tiers on the resume product.** Every feature of EasyResume — master resume, job versions, templates, PDF export, keyword analysis — remains free forever.

Monetization lives exclusively in NeatBoard's referral marketplace (Phase 2). The distinction is:

| Product | Pricing Model |
|---------|---------------|
| EasyResume (resume builder) | **Always free** — no exceptions |
| NeatBoard: Job Discovery | Free — browsing, searching, saving jobs is free |
| NeatBoard: Application Tracker | Free — logging and tracking applications is free |
| NeatBoard: Referral Marketplace | **Paid** — per-referral fee or monthly/annual subscription |

This keeps the user base growing (free resume tool acquires users) while NeatBoard's referral network is the monetization engine.

**Shared infrastructure:**
- Same PostgreSQL database (Neon)
- Same authentication (Better Auth + Google OAuth)
- Same `User` model — extend with `domain`, `role`, `subscriptionStatus` (referral tier only)
- Same Prisma ORM, Tailwind, shadcn/ui, Next.js App Router

**User context:** A user logged into EasyResume is automatically a NeatBoard user. No separate registration.

---

## 6. MVP Feature Set (Phase 1 — Weeks 1–6)

| # | Feature | Priority | Notes |
|---|---------|----------|-------|
| 1 | Domain-restricted access via email | P0 | Extend existing Better Auth user model |
| 2 | Company dataset import (admin seed) | P0 | Greenhouse + Lever ATS types |
| 3 | Automated job scraping (Greenhouse, Lever) | P0 | Background worker service |
| 4 | Job normalization and deduplication | P0 | SHA-256 hash strategy |
| 5 | Job listing page with pagination | P0 | ISR + server-side filters |
| 6 | Job search (keyword + filters) | P0 | PostgreSQL Full Text Search |
| 7 | Job detail page | P0 | Full description + external apply CTA |
| 8 | Save jobs | P1 | Authenticated users only |
| 9 | Manual application logging | P1 | Add job to personal tracker |
| 10 | Application pipeline view | P1 | Kanban-like stage management |

---

## 7. Phase 2 Feature Set (Weeks 7–12)

| # | Feature | Priority |
|---|---------|----------|
| 1 | Referrer registration and profile creation | P0 |
| 2 | Admin referrer verification queue | P0 |
| 3 | Referrer criteria management (skills, experience, limits) | P0 |
| 4 | Candidate-browsable referrer directory | P0 |
| 5 | Match notification engine | P0 |
| 6 | Referral request flow (free + paid) | P0 |
| 7 | Stripe payment integration | P0 |
| 8 | Referral status tracking dashboard | P1 |
| 9 | In-platform messaging (email bridge) | P1 |
| 10 | Subscription plans (monthly + annual) | P1 |

---

## 8. Phase 3 Feature Set (Weeks 13–18)

| # | Feature | Priority |
|---|---------|----------|
| 1 | Resume → job application linking (1-click from EasyResume) | P0 |
| 2 | Advanced ATS integrations (Workday, Taleo, Ashby) | P1 |
| 3 | ML-based referral match scoring | P1 |
| 4 | Referrer analytics dashboard | P1 |
| 5 | Review and rating system | P1 |
| 6 | Admin analytics dashboard | P1 |
| 7 | Mobile-responsive PWA improvements | P2 |

---

## 9. Explicit Non-Goals (MVP Phase 1)

- ❌ Employer-facing job posting dashboard
- ❌ Real-time chat/messaging
- ❌ AI-generated job recommendations
- ❌ Mobile native app
- ❌ Browser extension
- ❌ LinkedIn OAuth scraping
- ❌ Salary data aggregation

---

## 10. Success Metrics

### Acquisition
| Metric | Target | Timeline |
|--------|--------|----------|
| Registered users (domain-authorized) | 1,000 | Month 3 |
| Jobs aggregated | 10,000 active listings | Month 3 |

### Engagement
| Metric | Target | Timeline |
|--------|--------|----------|
| Users saving ≥ 3 jobs | 40% of active users | Month 3 |
| Users with ≥ 1 application tracked | 50% of active users | Month 3 |
| Weekly active return rate | 30% | Month 3 |

### Quality
| Metric | Target | Timeline |
|--------|--------|----------|
| Duplicate rate | < 5% | Ongoing |
| Scrape success rate | > 90% | Ongoing |
| Search latency | < 2 seconds | Ongoing |

### Referral (Phase 2)
| Metric | Target | Timeline |
|--------|--------|----------|
| Verified referrers | 100+ | Month 6 |
| Referral conversion (to interview) | 15% | Month 6 |
| Monthly Recurring Revenue | $10K MRR | Month 6 |
| Premium subscriber conversion | 20% of free users | Month 6 |

---

## 11. Constraints

- **EasyResume is always free** — the resume builder product has no paid tier, ever
- Payments apply only to NeatBoard referral requests and referral subscriptions
- Must run on same Next.js monorepo as EasyResume
- Must share same PostgreSQL database
- Must use Vercel for frontend hosting
- Background scraping worker deployed separately (Railway/Render)
- No employer dashboard in MVP
- No manual job posting — all jobs sourced from ATS

---

## 12. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| ATS API structure changes | Medium | High | Modular adapter pattern per ATS |
| Low initial job volume | Medium | Medium | Prioritize top-hiring companies first |
| Domain whitelist complexity | Low | High | Admin UI for domain management |
| Referrer quality issues | Medium | High | Manual admin verification before profile goes live |
| Payment disputes | Low | High | Stripe escrow, clear refund policy |
| Scraper banned by ATS | Low | High | Respect rate limits, use official APIs not HTML scraping |
