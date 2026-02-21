# 01 — Admin Portal: Product Requirements Document

> Unified Admin Portal for EasyResume + NeatBoard — the operational command center for platform administrators.

**Version:** 1.0  
**Date:** February 21, 2026  
**Author:** Product Manager  
**Status:** Draft

---

## 1. Executive Summary

The EasyResume + NeatBoard platform currently lacks a proper admin experience. Platform administrators have no centralized interface for user management, content oversight, system monitoring, or operational tasks. The existing admin implementation consists of a single referrer verification page at `/admin/referrers` with no navigation from either product.

This document defines the **complete Admin Portal** — a unified administrative interface that serves both EasyResume and NeatBoard from a single, purpose-built dashboard.

---

## 2. Problem Statement

### Problem 1: No Admin Entry Point

- There is **no link** from EasyResume or NeatBoard to the admin panel
- Admins must manually type `/admin/referrers` to access the one existing page
- New admins have no discoverability of admin tools
- Mobile users cannot access admin at all (no mobile nav link)

### Problem 2: Critical Admin Functions Missing

- **User management** — No UI to view/search/manage users, change roles, handle subscriptions
- **Analytics** — No dashboard showing platform health, engagement, or revenue
- **Content moderation** — No tools for reviewing job listings, referral disputes, or reports
- **Company management** — Companies can only be added via raw SQL
- **Domain management** — Domain whitelist managed via direct database queries
- **Scraper monitoring** — No visual scrape health dashboard; only raw log entries
- **Financial operations** — No view of payments, refunds, or revenue trends

### Problem 3: No Unified Operations View

- Admin must context-switch between database queries, hosting dashboards, and payment provider
- No single pane of glass for platform health
- No alerts or notifications for issues requiring admin attention
- No audit trail for admin actions

---

## 3. Product Vision

> **One admin portal. Both products. Complete operational control.**

The Admin Portal is the centralized command center where platform administrators monitor, manage, and operate the entire EasyResume + NeatBoard ecosystem — without ever touching the database directly.

---

## 4. Target Users

### 4.1 Primary: Platform Admin (Operational)

| Attribute | Description |
|-----------|-------------|
| **Role** | `ADMIN` in User model |
| **Responsibility** | Day-to-day operations — verify referrers, manage companies, monitor scraper, handle user issues |
| **Frequency** | Daily (15–30 min) |
| **Pain** | No tools, no visibility, everything requires database access |
| **Goal** | Handle all operational tasks from one interface |

### 4.2 Secondary: Super Admin (System)

| Attribute | Description |
|-----------|-------------|
| **Role** | `SUPER_ADMIN` in User model (proposed) |
| **Responsibility** | System configuration, admin role management, advanced analytics, feature flags |
| **Frequency** | Weekly or as needed |
| **Pain** | Cannot delegate operational tasks to junior admins without full database access |
| **Goal** | Full platform control with audit trails |

---

## 5. Integration with EasyResume & NeatBoard

The Admin Portal is **not a standalone application**. It lives in the same Next.js monorepo under the `(admin)` route group.

### 5.1 Cross-Product Navigation

| From | To | Trigger |
|------|----|---------|
| EasyResume (`/dashboard`) | Admin Portal (`/admin`) | ⚙️ Admin gear icon in header (ADMIN only) |
| NeatBoard (`/board/*`) | Admin Portal (`/admin`) | ⚙️ Admin gear icon in header (ADMIN only) |
| Admin Portal (`/admin/*`) | EasyResume | "Back to EasyResume" link |
| Admin Portal (`/admin/*`) | NeatBoard | "Back to NeatBoard" link |

### 5.2 Shared Infrastructure

| Resource | Shared? | Notes |
|----------|---------|-------|
| Authentication | ✅ Same Better Auth session | Role check at admin layout level |
| Database | ✅ Same PostgreSQL (Neon) | Admin reads same tables + new admin-specific tables |
| ORM | ✅ Same Prisma | Extend schema with admin models |
| Hosting | ✅ Same Vercel | Admin pages are Next.js App Router routes |
| Design System | ✅ Extended Swiss Knife | Ink/Signal palette with data-dense adaptations |

---

## 6. Feature Set

### Module 1: Admin Dashboard (Home)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 1.1 | KPI Overview Cards | P0 | Total users, active jobs, pending referrers, revenue |
| 1.2 | Real-time Alerts | P0 | Scraper failures, pending verifications, payment disputes |
| 1.3 | Quick Actions | P1 | Shortcuts to most common admin tasks |
| 1.4 | Activity Feed | P1 | Recent admin actions and system events |
| 1.5 | Trend Charts | P2 | User growth, job volume, revenue over time |

### Module 2: User Management

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 2.1 | User Directory | P0 | Paginated, searchable list of all users |
| 2.2 | User Detail View | P0 | Full profile: resumes, applications, saved jobs, referral activity |
| 2.3 | Role Management | P0 | Change user role (CANDIDATE/REFERRER/BOTH/ADMIN) |
| 2.4 | Subscription Management | P1 | View/modify subscription status, grant premium |
| 2.5 | User Actions | P1 | Deactivate, suspend, or delete user accounts |
| 2.6 | User Export | P2 | CSV export of user data |

### Module 3: Company Management

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 3.1 | Company Directory | P0 | All companies with ATS type, job count, status |
| 3.2 | Add Company | P0 | Form to add new company with ATS configuration |
| 3.3 | Edit Company | P0 | Update company details, ATS identifiers, tier |
| 3.4 | Bulk Import | P1 | CSV upload for batch company onboarding |
| 3.5 | Company Analytics | P2 | Per-company job volume, application stats |

### Module 4: Job Management

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 4.1 | Job Directory | P0 | Paginated list of all jobs with filters |
| 4.2 | Job Detail (Admin View) | P0 | Full job data + scrape metadata + user engagement stats |
| 4.3 | Bulk Actions | P1 | Mass activate/deactivate, mass delete stale jobs |
| 4.4 | Job Quality Review | P1 | Flag low-quality or duplicate listings |
| 4.5 | Job Analytics | P2 | Most viewed, most saved, most applied |

### Module 5: Referrer Verification & Management

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 5.1 | Verification Queue | P0 | Pending referrers with approve/reject actions (exists, needs enhancement) |
| 5.2 | Referrer Directory | P0 | All referrers with status, company, activity |
| 5.3 | Referrer Detail | P0 | Full profile, request history, monthly stats |
| 5.4 | Referrer Performance | P1 | Acceptance rate, response time, candidate satisfaction |
| 5.5 | Bulk Verification | P2 | Process multiple referrers at once |

### Module 6: Scraper Operations Center

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 6.1 | Scrape Health Dashboard | P0 | Success rate, jobs per run, last run time, per-company status |
| 6.2 | Scrape Log Viewer | P0 | Detailed logs with filtering and search |
| 6.3 | Manual Scrape Trigger | P0 | Trigger scrape for specific company or all companies |
| 6.4 | Scrape Schedule Config | P1 | Adjust scrape frequency per company |
| 6.5 | Error Alerting | P1 | Configurable alerts for scrape failures |

### Module 7: Financial Operations

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 7.1 | Revenue Dashboard | P0 | Total revenue, MRR, subscription vs. per-referral breakdown |
| 7.2 | Transaction Ledger | P0 | All payments with status, user, amount, date |
| 7.3 | Refund Management | P1 | Process refunds with reason tracking |
| 7.4 | Subscription Overview | P1 | Active subscribers, churn rate, renewal pipeline |
| 7.5 | Revenue Forecasting | P2 | Projected revenue based on trends |

### Module 8: Domain Whitelist Management

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 8.1 | Domain Directory | P0 | All whitelisted domains with user count per domain |
| 8.2 | Add/Remove Domain | P0 | CRUD operations with impact preview |
| 8.3 | Domain Analytics | P1 | Users per domain, engagement per domain |
| 8.4 | Pending Access Requests | P2 | Users who tried to sign in from non-whitelisted domains |

### Module 9: System Settings (Super Admin)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 9.1 | Admin Role Management | P0 | Grant/revoke admin access |
| 9.2 | Audit Log | P1 | All admin actions with timestamp, actor, details |
| 9.3 | Platform Configuration | P1 | Referral pricing, matching thresholds, scrape intervals |
| 9.4 | Feature Flags | P2 | Enable/disable features without deployment |

---

## 7. Explicit Non-Goals (Phase 1)

- ❌ Employer-facing dashboard (separate product)
- ❌ Real-time chat support for users
- ❌ AI-powered admin recommendations
- ❌ Multi-tenancy / white-label admin
- ❌ Native mobile admin app
- ❌ Email campaign management
- ❌ Custom report builder

---

## 8. Success Metrics

### Operational Efficiency

| Metric | Target | Timeline |
|--------|--------|----------|
| Admin tasks completed via UI (vs. SQL) | 90% | Month 1 post-launch |
| Average referrer verification time | < 4 hours | Ongoing |
| Time to resolve user issues | < 15 minutes | Ongoing |

### Platform Health

| Metric | Target | Timeline |
|--------|--------|----------|
| Scrape failure detection time | < 15 minutes | Ongoing |
| Payment dispute resolution time | < 24 hours | Ongoing |
| System uptime awareness | Real-time | Ongoing |

### Admin Satisfaction

| Metric | Target | Timeline |
|--------|--------|----------|
| Admin tasks requiring direct DB access | < 5% | Month 2 |
| Time spent on daily admin tasks | < 20 minutes | Month 2 |

---

## 9. Phased Delivery

### Phase A: Foundation (Week 1–2)

- [ ] Admin dashboard with KPI cards
- [ ] Enhanced navigation (admin links from EasyResume + NeatBoard)
- [ ] Sidebar navigation with all modules
- [ ] User directory with search and filters

### Phase B: Core Operations (Week 3–4)

- [ ] Company management (add, edit, activate/deactivate)
- [ ] Enhanced referrer verification queue
- [ ] Scrape health dashboard and log viewer
- [ ] Domain whitelist management UI
- [ ] Manual scrape trigger

### Phase C: Financial & Analytics (Week 5–6)

- [ ] Transaction ledger
- [ ] Revenue dashboard
- [ ] Refund management
- [ ] User detail view with full activity history
- [ ] Job management and bulk actions

### Phase D: Advanced (Week 7–8)

- [ ] Audit logging
- [ ] Admin role management
- [ ] Platform configuration UI
- [ ] System settings
- [ ] Export capabilities (CSV)

---

## 10. Constraints

- Must run in the same Next.js monorepo
- Must share the same PostgreSQL database
- Must Use the same Better Auth session (no separate admin login)
- Must be Vercel-deployable (no separate admin server)
- Must not break existing EasyResume or NeatBoard routes/functionality
- Admin layout and components should be isolated in `(admin)` route group
- Swiss Knife design system must be extended, not replaced

---

## 11. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Admin page performance with large datasets | Medium | High | Server-side pagination, virtual scrolling, query optimization |
| Unauthorized access to admin routes | Low | Critical | Middleware-level role guard + layout-level check (double gate) |
| Admin action causes data corruption | Low | Critical | Soft deletes only, confirmation modals, audit logging |
| Feature scope creep | High | Medium | Strict phase gating, MoSCoW prioritization |
| Design inconsistency with main products | Medium | Low | Extend Swiss Knife system, share component library |

---

## 12. Dependencies

| Dependency | Status | Blocker? |
|------------|--------|----------|
| User model `ADMIN` role | ✅ Exists | No |
| Referrer verification API | ✅ Exists | No |
| Stripe webhook data | ✅ Exists | No |
| ScrapeLog model | ✅ Exists | No |
| Company model | ✅ Exists | No |
| AllowedDomain model | ✅ Exists | No |
| Audit Log model | ❌ New required | Yes (Phase D) |
| Admin notification system | ❌ New required | No (P1 feature) |

---

_Last updated: February 21, 2026_
