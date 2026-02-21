# 02 — Admin Portal: Information Architecture

> Route map, navigation hierarchy, page inventory, and admin ↔ app navigation strategy.

---

## 1. Design Principles

| Principle | Decision |
|-----------|----------|
| **One portal, two products** | Admin controls both EasyResume and NeatBoard from `/admin/*` |
| **Always reachable** | Admin link visible in both product headers (ADMIN role only) |
| **Sidebar-first** | Collapsible sidebar for 10+ modules; top-bar too cramped |
| **Progressive disclosure** | Dashboard → Module list → Detail page |
| **Deep-linkable** | Every admin screen has a unique URL, shareable with other admins |
| **Non-destructive** | Destructive actions require confirmation; soft deletes preferred |

---

## 2. Top-Level Route Map

```
── EasyResume (existing, updated) ─────────────────────
/dashboard                 → Resume dashboard (add admin icon)

── NeatBoard (existing, updated) ──────────────────────
/board/*                   → NeatBoard pages (add admin icon)

── Admin Portal (NEW) ─────────────────────────────────
/admin                     → Admin Dashboard (home)

/admin/users               → User directory
/admin/users/[userId]      → User detail view

/admin/companies           → Company directory
/admin/companies/new       → Add company form
/admin/companies/[companyId] → Company detail/edit

/admin/jobs                → Job directory
/admin/jobs/[jobId]        → Job detail (admin view)

/admin/referrers           → Referrer verification + directory (enhanced)
/admin/referrers/[profileId] → Referrer detail

/admin/scraper             → Scrape operations center
/admin/scraper/logs        → Detailed scrape logs
/admin/scraper/[companyId] → Per-company scrape history

/admin/finance             → Revenue dashboard
/admin/finance/transactions → Transaction ledger
/admin/finance/refunds     → Refund management
/admin/finance/subscriptions → Subscription overview

/admin/domains             → Domain whitelist management (enhanced)

/admin/settings            → System settings (Super Admin)
/admin/settings/admins     → Admin role management
/admin/settings/audit-log  → Audit log viewer
/admin/settings/config     → Platform configuration
```

---

## 3. Navigation Structure

### 3.1 Admin Sidebar (Primary Navigation)

```
┌────────────────────────────┐
│  ⚙ ADMIN PORTAL           │
│                            │
│  📊 Dashboard       /admin │
│  ─────────────────         │
│  👥 Users        /admin/users │
│  🏢 Companies   /admin/companies │
│  💼 Jobs         /admin/jobs │
│  ✅ Referrers   /admin/referrers │
│  ─────────────────         │
│  🔄 Scraper     /admin/scraper │
│  💰 Finance     /admin/finance │
│  🌐 Domains     /admin/domains │
│  ─────────────────         │
│  ⚙ Settings     /admin/settings │
│                            │
│  ─────────────────         │
│  ← EasyResume   /dashboard │
│  ← NeatBoard    /board     │
└────────────────────────────┘
```

> **Note:** Icons shown above are descriptive labels. In implementation, use **Lucide React SVG icons** — no emojis.

### 3.2 Sidebar Groups

| Group | Modules | Purpose |
|-------|---------|---------|
| **Overview** | Dashboard | Platform health at a glance |
| **Manage** | Users, Companies, Jobs, Referrers | Core entity management |
| **Operations** | Scraper, Finance, Domains | System operations |
| **System** | Settings | Configuration (Super Admin) |

### 3.3 Entry Points from Products

**From EasyResume (`/dashboard`):**
```
EASYRESUME    [Jobs]   [Profile]   [⚙ Admin]   [Logout]
                                    ↑
                          Only visible when user.neatboardRole === 'ADMIN'
```

**From NeatBoard (`/board/*`):**
```
NEATBOARD   [Jobs] [Saved] [Tracker] [Refer]   [⚙ Admin]   [Resume Builder] [Profile] [Logout]
                                                  ↑
                                        Only visible when user.neatboardRole === 'ADMIN'
```

### 3.4 Mobile Navigation

On mobile (< 768px):
- Sidebar collapses to a **hamburger menu** (slide-over drawer)
- Admin icon in headers remains visible
- No bottom tab bar for admin (unlike NeatBoard)
- Critical actions accessible from dashboard quick actions

---

## 4. Page Inventory

### 4.1 Dashboard

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Admin Home | `/admin` | SSR + Client | KPI cards, alerts, activity feed, quick actions |

### 4.2 User Management

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| User Directory | `/admin/users` | SSR + Client Filter | Paginated user list with search, role filter |
| User Detail | `/admin/users/[userId]` | SSR | Full user profile, activity history, admin actions |

### 4.3 Company Management

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Company Directory | `/admin/companies` | SSR + Client Filter | All companies with job count, ATS status |
| Add Company | `/admin/companies/new` | CSR | Form to add company with ATS config |
| Company Detail | `/admin/companies/[companyId]` | SSR + CSR | Edit form, scrape history, job stats |

### 4.4 Job Management

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Job Directory | `/admin/jobs` | SSR + Client Filter | All jobs with status, company, engagement |
| Job Detail | `/admin/jobs/[jobId]` | SSR | Full job data, scrape metadata, user stats |

### 4.5 Referrer Management

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Referrer Dashboard | `/admin/referrers` | SSR + CSR | Verification queue + all referrers |
| Referrer Detail | `/admin/referrers/[profileId]` | SSR | Full profile, request history, performance |

### 4.6 Scraper Operations

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Scrape Center | `/admin/scraper` | SSR + CSR | Health dashboard, manual trigger, company status |
| Scrape Logs | `/admin/scraper/logs` | SSR + Client Filter | Filterable log viewer with pagination |
| Company Scrapes | `/admin/scraper/[companyId]` | SSR | Per-company scrape history and config |

### 4.7 Financial Operations

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Revenue Dashboard | `/admin/finance` | SSR + Client | Revenue charts, MRR, breakdown by type |
| Transaction List | `/admin/finance/transactions` | SSR + Client Filter | All payments with filters |
| Refund Manager | `/admin/finance/refunds` | CSR | Process and track refunds |
| Subscriptions | `/admin/finance/subscriptions` | SSR + Client Filter | Active subscribers, churn |

### 4.8 Domain Management

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Domain Directory | `/admin/domains` | SSR + CSR | All domains with user count, CRUD |

### 4.9 System Settings

| Page | Route | Rendering | Description |
|------|-------|-----------|-------------|
| Settings Home | `/admin/settings` | CSR | Platform config, pricing, thresholds |
| Admin Management | `/admin/settings/admins` | SSR + CSR | Grant/revoke admin roles |
| Audit Log | `/admin/settings/audit-log` | SSR + Client Filter | Timestamped admin action history |
| Platform Config | `/admin/settings/config` | CSR | Referral pricing, scrape intervals |

---

## 5. Route Group Structure (Next.js App Router)

```
src/app/
├── (auth)/                         ← existing
├── (dashboard)/                    ← existing EasyResume (add admin icon)
├── (board)/                        ← existing NeatBoard (add admin icon)
├── (admin)/                        ← ENHANCED
│   ├── layout.tsx                  ← Admin shell: sidebar + header + role guard
│   └── admin/
│       ├── page.tsx                ← Admin Dashboard
│       ├── users/
│       │   ├── page.tsx            ← User Directory
│       │   └── [userId]/
│       │       └── page.tsx        ← User Detail
│       ├── companies/
│       │   ├── page.tsx            ← Company Directory
│       │   ├── new/
│       │   │   └── page.tsx        ← Add Company
│       │   └── [companyId]/
│       │       └── page.tsx        ← Company Detail/Edit
│       ├── jobs/
│       │   ├── page.tsx            ← Job Directory
│       │   └── [jobId]/
│       │       └── page.tsx        ← Job Detail (Admin View)
│       ├── referrers/
│       │   ├── page.tsx            ← Referrer Dashboard (enhanced)
│       │   └── [profileId]/
│       │       └── page.tsx        ← Referrer Detail
│       ├── scraper/
│       │   ├── page.tsx            ← Scrape Operations Center
│       │   ├── logs/
│       │   │   └── page.tsx        ← Detailed Scrape Logs
│       │   └── [companyId]/
│       │       └── page.tsx        ← Per-Company Scrape History
│       ├── finance/
│       │   ├── page.tsx            ← Revenue Dashboard
│       │   ├── transactions/
│       │   │   └── page.tsx        ← Transaction Ledger
│       │   ├── refunds/
│       │   │   └── page.tsx        ← Refund Manager
│       │   └── subscriptions/
│       │       └── page.tsx        ← Subscription Overview
│       ├── domains/
│       │   └── page.tsx            ← Domain Management (enhanced)
│       └── settings/
│           ├── page.tsx            ← Settings Home
│           ├── admins/
│           │   └── page.tsx        ← Admin Role Management
│           ├── audit-log/
│           │   └── page.tsx        ← Audit Log
│           └── config/
│               └── page.tsx        ← Platform Configuration
```

---

## 6. Layout Hierarchy

```
RootLayout (src/app/layout.tsx)
└── AdminLayout (src/app/(admin)/layout.tsx)
    ├── AdminSidebar (collapsible)
    │   ├── Logo + Brand
    │   ├── Navigation Groups
    │   ├── Product Links (EasyResume, NeatBoard)
    │   └── Collapse Toggle
    ├── AdminHeader (top bar)
    │   ├── Page Title + Breadcrumb
    │   ├── Search (global admin search)
    │   ├── Notifications Bell
    │   └── Admin Profile + Logout
    └── Page Content
```

### AdminLayout includes:
- Double role guard (middleware + layout-level)
- Sidebar state persistence (localStorage)
- Toast notification system
- Global admin search command palette (Cmd+K)
- Breadcrumb context provider

---

## 7. Middleware Strategy

```typescript
// middleware.ts (extends existing)
matcher: ['/board/:path*', '/admin/:path*']

// Admin routes
/admin              → require ADMIN or SUPER_ADMIN role
/admin/settings/*   → require SUPER_ADMIN role
/admin/*            → require ADMIN role → redirect /dashboard if unauthorized
```

---

## 8. URL Patterns

### Listing Pages

All listing pages support URL query params for filtering/pagination:

| Param | Type | Example |
|-------|------|---------|
| `q` | string | `?q=john@company.com` |
| `status` | string | `?status=PENDING` |
| `role` | string | `?role=ADMIN` |
| `page` | number | `?page=2` |
| `limit` | number | `?limit=50` |
| `sort` | string | `?sort=createdAt` |
| `order` | string | `?order=desc` |

### Detail Pages

Detail pages use entity IDs in the URL:
- `/admin/users/cuid_abc123`
- `/admin/companies/cuid_xyz789`
- `/admin/referrers/cuid_ref456`

---

## 9. Cross-Linking from Admin to Main Products

| From Admin | To Product | Use Case |
|------------|-----------|----------|
| User Detail → "View Resumes" | EasyResume Editor | Admin wants to see user's resume |
| User Detail → "View Applications" | NeatBoard Tracker | Admin wants to see user's tracker |
| Job Detail → "View on Board" | NeatBoard Job Detail | Admin wants to see public-facing job page |
| Company Detail → "View Jobs" | NeatBoard Jobs (filtered) | Admin wants to see all jobs from company |
| Referrer Detail → "View Public Profile" | NeatBoard Referrer Page | Admin wants to see referrer's public listing |

---

_Last updated: February 21, 2026_
