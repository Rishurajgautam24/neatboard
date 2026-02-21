# NeatBoard Engineering Documentation

> NeatBoard is the career intelligence module built on top of EasyResume. Job Discovery + Application Tracking + Referral Marketplace — all in one integrated platform.
>
> **Same codebase. Same database. Same auth. New domain.**

---

## Document Index

| # | Document | What It Covers |
|---|----------|---------------|
| 01 | [Product Requirements](./01-product-requirements.md) | Vision, personas, feature set by phase, success metrics, risks |
| 02 | [User Stories & Acceptance Criteria](./02-user-stories-and-acceptance-criteria.md) | Full user story catalog across all 5 epics |
| 03 | [Information Architecture](./03-information-architecture.md) | URL structure, navigation hierarchy, page inventory, route groups |
| 04 | [System Architecture](./04-system-architecture.md) | High-level architecture, module responsibilities, data flows, caching, security |
| 05 | [Database Schema](./05-database-schema.md) | Prisma schema extensions, all NeatBoard tables, indexes, FTS setup |
| 06 | [API Contracts](./06-api-contracts.md) | All API routes, Server Actions, request/response shapes |
| 07 | [Module Structure](./07-module-structure.md) | Full directory structure delta, module interfaces, middleware, env vars |
| 08 | [Scraping Engine Spec](./08-scraping-engine-spec.md) | Worker architecture, ATS adapters, normalization, dedup, error handling |
| 09 | [Matching Engine Spec](./09-matching-engine-spec.md) | Referral matching algorithm, scoring formula, notification system |
| 10 | [Development Phases](./10-development-phases.md) | Sprint-by-sprint build plan with exit criteria for each phase |
| 11 | [Environment & DevOps](./11-environment-and-devops.md) | Services, env vars, deployment, CI/CD, monitoring, cost |
| 12 | [Testing Strategy](./12-testing-strategy.md) | Test philosophy, coverage targets, unit/integration/E2E patterns |

---

## Product at a Glance

```
EasyResume (existing)     NeatBoard (new module)
─────────────────────     ──────────────────────
Build your resume    ───►  Discover curated jobs
Create versions      ◄───  Track applications
Export PDF                 Get warm referrals
/dashboard                 /board
```

---

## Phased Delivery

| Phase | Duration | Ships |
|-------|----------|-------|
| 0 — Foundation | Week 1 | DB migration, middleware, layouts |
| 1 — Job Discovery | Weeks 2–5 | Scraper + job listing + search + save |
| 2 — App Tracker | Weeks 6–7 | Kanban pipeline + resume linking |
| 3 — Referrals | Weeks 8–12 | Referrer marketplace + payments |
| 4 — Integration | Weeks 13–14 | Cross-product deep links + hardening |
| 5 — Scale | Weeks 15–18 | More ATS, ML scoring, caching |

**Launch target:** End of Phase 2 (Week 7) — Job Discovery + Tracker live

---

## Key Design Decisions

1. **EasyResume is always free** — The resume builder (all features: editor, versions, templates, PDF export) has no paid tier, ever. This is a non-negotiable product principle. Monetization lives only in NeatBoard's referral marketplace.
2. **Monorepo integration** — NeatBoard lives under `src/app/(board)/` in the same Next.js project. Zero separate deployment.
3. **Shared schema** — The existing `User` table is extended with additive fields. All NeatBoard tables are new additions. No existing migrations touched.
4. **Async scraping** — Scraper is a Railway worker service that reads from the same DB. Connected via Upstash Redis queue. Vercel Cron triggers every 6 hours.
5. **FTS over Elasticsearch** — PostgreSQL `tsvector` + GIN index handles search requirements at MVP scale. Upgrade path to Meilisearch defined.
6. **Phase-gated referral system** — Referral features are Phase 2 and designed as additive. Platform ships value without it.
7. **Revenue-gated referrals only** — Payments apply exclusively to referral requests. Job discovery, saving, and application tracking are free for all users.
