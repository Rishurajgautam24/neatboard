# 03 — Information Architecture

> URL structure, navigation hierarchy, page inventory, and routing strategy for NeatBoard inside the EasyResume monorepo.

---

## 1. Design Principles

| Principle | Decision |
|-----------|----------|
| **Integrated, not separate** | NeatBoard lives under the same domain, same auth session |
| **Clear URL namespace** | All NeatBoard routes under `/board/` prefix |
| **EasyResume unchanged** | Existing `/dashboard`, `/editor` routes untouched |
| **Progressive access** | Public browsing of jobs, auth required for save/track/refer |
| **Module isolation** | NeatBoard pages use NeatBoard-specific layouts and nav |

---

## 2. Top-Level Route Map

```
/                         → Landing page (updated to mention NeatBoard)
/login                    → Auth page (shared, existing)
/register                 → Auth page (shared, existing)

── EasyResume ──────────────────────────────────────────
/dashboard                → Resume dashboard (existing)
/editor/[resumeId]/[versionId] → Resume editor (existing)

── NeatBoard ────────────────────────────────────────────
/board                    → NeatBoard home (redirect → /board/jobs)
/board/jobs               → Job listing (public)
/board/jobs/[jobId]       → Job detail (public)
/board/saved              → Saved jobs (auth required)
/board/tracker            → Application pipeline (auth required)
/board/tracker/[appId]    → Application detail drawer (auth required)
/board/referrals          → Referrer directory (auth required)
/board/referrals/[referrerId] → Referrer profile detail (auth required)
/board/pricing            → Subscription plans (public)
/board/onboarding         → First-time NeatBoard intro (auth required)

── Admin ─────────────────────────────────────────────── 
/admin/referrers          → Referrer verification queue (ADMIN role)
/admin/companies          → Company management (ADMIN role)
/admin/scrape             → Manual scrape trigger (ADMIN role)
/admin/domains            → Domain whitelist management (ADMIN role)
```

---

## 3. NeatBoard Navigation Structure

### 3.1 Primary Navigation (Desktop Sidebar / Top Bar)

```
NeatBoard
├── Jobs          → /board/jobs
├── Saved         → /board/saved         [auth badge]
├── Tracker       → /board/tracker       [auth badge]
└── Referrals     → /board/referrals     [auth badge]
```

### 3.2 Mobile Navigation (Bottom Tab Bar)

```
[ Jobs ] [ Saved ] [ Tracker ] [ Referrals ] [ Profile ]
```

### 3.3 EasyResume ↔ NeatBoard Link

The existing EasyResume top navigation gets a "Board" link added:
```
EasyResume Nav:  [ Dashboard ]  [ Board ← new ]  [ Profile ]
```

---

## 4. Page Inventory

### 4.1 Public Pages (No Auth Required)

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Job Listing | `/board/jobs` | ISR (30 min) | Paginated job cards with search + filters |
| Job Detail | `/board/jobs/[jobId]` | SSR (dynamic) | Full job information, apply button |
| Pricing | `/board/pricing` | Static | Subscription plan comparison |

### 4.2 Authenticated Candidate Pages

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Board Home | `/board` | Redirect | → `/board/jobs` |
| Saved Jobs | `/board/saved` | SSR | List of saved job cards |
| Tracker | `/board/tracker` | CSR | Kanban pipeline view |
| Application Detail | `/board/tracker/[appId]` | CSR (drawer) | Full application context |
| Referrer Directory | `/board/referrals` | SSR + client filter | Grid of active verified referrers |
| Referrer Profile | `/board/referrals/[referrerId]` | SSR | Referrer detail + request flow |
| Onboarding | `/board/onboarding` | CSR | First-time welcome flow |

### 4.3 Authenticated Referrer Pages

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| My Referrer Profile | `/board/profile/referrer` | CSR | Manage criteria, availability, view requests |

### 4.4 Admin Pages

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Referrer Queue | `/admin/referrers` | SSR | Approve/reject referrer applications |
| Company Manager | `/admin/companies` | SSR + CSR | Add companies, set ATS type |
| Scrape Control | `/admin/scrape` | CSR | Trigger manual scrape, view scrape logs |
| Domain Whitelist | `/admin/domains` | SSR + CSR | Manage allowed email domains |

---

## 5. Route Group Structure (Next.js App Router)

```
src/app/
├── (auth)/                         ← existing
│   ├── login/
│   └── register/
├── (dashboard)/                    ← existing EasyResume
│   └── dashboard/
├── (editor)/                       ← existing EasyResume
│   └── editor/[resumeId]/[versionId]/
├── (board)/                        ← NEW NeatBoard routes
│   ├── layout.tsx                  ← NeatBoard shell layout (sidebar nav)
│   ├── board/
│   │   ├── page.tsx                ← redirect to /board/jobs
│   │   ├── jobs/
│   │   │   ├── page.tsx            ← job listing
│   │   │   └── [jobId]/
│   │   │       └── page.tsx        ← job detail
│   │   ├── saved/
│   │   │   └── page.tsx
│   │   ├── tracker/
│   │   │   ├── page.tsx            ← kanban view
│   │   │   └── [appId]/
│   │   │       └── page.tsx        ← application detail (or drawer handler)
│   │   ├── referrals/
│   │   │   ├── page.tsx            ← referrer directory
│   │   │   └── [referrerId]/
│   │   │       └── page.tsx        ← referrer detail
│   │   ├── pricing/
│   │   │   └── page.tsx
│   │   └── onboarding/
│   │       └── page.tsx
└── (admin)/                        ← NEW admin section
    ├── layout.tsx                  ← admin shell (ADMIN role guard)
    └── admin/
        ├── referrers/
        │   └── page.tsx
        ├── companies/
        │   └── page.tsx
        ├── scrape/
        │   └── page.tsx
        └── domains/
            └── page.tsx
```

---

## 6. Layout Hierarchy

```
RootLayout (src/app/layout.tsx)
└── BoardLayout (src/app/(board)/layout.tsx)
    ├── BoardSidebar (desktop)
    ├── BoardTopBar (mobile)
    └── Page Content
```

### BoardLayout includes:
- Domain restriction check (middleware or layout-level server component)
- NeatBoard-specific navigation
- Breadcrumb context provider
- Toast notifications

---

## 7. Middleware Strategy

```
// middleware.ts (extends existing)
matcher: ['/board/:path*', '/admin/:path*']

/board/jobs          → public (no redirect)
/board/jobs/[id]     → public (no redirect)
/board/pricing       → public (no redirect)
/board/saved         → require auth → redirect /login
/board/tracker       → require auth → redirect /login  
/board/referrals     → require auth + domain check
/admin/:path*        → require ADMIN role → redirect /dashboard
```

---

## 8. Search and Filter URL Params

Job listing at `/board/jobs` uses URL query params:

| Param | Type | Example |
|-------|------|---------|
| `q` | string | `?q=frontend+engineer` |
| `location` | string | `?location=New+York` |
| `type` | string | `?type=full-time` |
| `level` | string | `?level=mid` |
| `company` | string | `?company=stripe` |
| `posted` | string | `?posted=7d` |
| `page` | number | `?page=2` |

All params shallow-merged, shareable links.

---

## 9. Key Linking Points: EasyResume ↔ NeatBoard

| From | To | Action |
|------|----|--------|
| Resume version editor | Job detail page | "Apply with this resume" button |
| Application tracker | Resume version | "View linked resume" link |
| Job detail page | Application tracker | "Add to tracker" button |
| Job detail page | Resume editor | "Tailor resume for this job" → creates version pre-filled with job description |
| EasyResume dashboard | NeatBoard tracker | "View applications for this resume" |

This deep cross-linkage is the core value proposition of having both products integrated.
