# 03 — Admin Portal: User Stories & Acceptance Criteria

> Complete user story catalog across all admin portal modules.

---

## Epic 1: Admin Navigation & Access

---

### US-A01: Admin Entry Point from EasyResume

**As an** admin using EasyResume,  
**I want to** see an admin link in the EasyResume header,  
**So that** I can navigate to the admin portal without typing URLs manually.

**Acceptance Criteria:**
- ⚙️ gear icon appears in EasyResume header nav, **only** when `user.neatboardRole === 'ADMIN'`
- Icon links to `/admin`
- Non-admin users see no change to their header
- Works on both desktop and mobile
- Icon has a tooltip: "Admin Portal"

**Priority:** P0

---

### US-A02: Admin Entry Point from NeatBoard

**As an** admin using NeatBoard,  
**I want to** access the admin portal from the NeatBoard header,  
**So that** I can switch to admin mode from any NeatBoard page.

**Acceptance Criteria:**
- ⚙️ gear icon appears in NeatBoard header nav, after existing navigation items
- Only visible when `user.neatboardRole === 'ADMIN'`
- Links to `/admin`
- Consistent placement with EasyResume admin icon (right side of header, before profile/logout)

**Priority:** P0

---

### US-A03: Admin Sidebar Navigation

**As an** admin,  
**I want to** navigate between all admin modules using a persistent sidebar,  
**So that** I can efficiently move between different management areas.

**Acceptance Criteria:**
- Collapsible sidebar with grouped navigation items
- Groups: Overview (Dashboard), Manage (Users, Companies, Jobs, Referrers), Operations (Scraper, Finance, Domains), System (Settings)
- Active item highlighted with accent color
- Sidebar state (expanded/collapsed) persists via localStorage
- Links to EasyResume and NeatBoard at bottom of sidebar
- On mobile (< 768px), sidebar becomes a hamburger-triggered drawer

**Priority:** P0

---

### US-A04: Admin Breadcrumbs

**As an** admin on a detail page,  
**I want to** see breadcrumbs showing my location in the admin hierarchy,  
**So that** I can navigate back to parent pages easily.

**Acceptance Criteria:**
- Format: `Admin / Users / john@example.com`
- Each breadcrumb segment is clickable
- Shown on all pages except the Dashboard
- On mobile, truncated to show only current + parent

**Priority:** P1

---

### US-A05: Admin Access Control

**As a** platform,  
**I want to** prevent unauthorized access to admin routes,  
**So that** only authorized admins can manage the platform.

**Acceptance Criteria:**
- Middleware-level check: all `/admin/*` routes require `ADMIN` or `SUPER_ADMIN` role
- Layout-level check: AdminLayout verifies role and redirects unauthorized users to `/dashboard`
- `/admin/settings/*` routes require `SUPER_ADMIN` role
- Unauthorized access attempt logged (future: audit log)
- Graceful redirect with no error flash

**Priority:** P0

---

## Epic 2: Admin Dashboard

---

### US-A06: Dashboard KPI Cards

**As an** admin,  
**I want to** see key platform metrics at a glance on the dashboard,  
**So that** I understand the current health of the platform immediately.

**Acceptance Criteria:**
- KPI cards shown: Total Users, Active Jobs, Pending Referrer Verifications, Monthly Revenue, Scrape Success Rate
- Each card shows: current value, change vs. previous period (↑/↓ with percentage)
- Data fetched server-side for fast initial load
- Cards are clickable — navigate to the relevant module

**Priority:** P0

---

### US-A07: Dashboard Alerts

**As an** admin,  
**I want to** see actionable alerts on the dashboard,  
**So that** I'm immediately aware of issues that need my attention.

**Acceptance Criteria:**
- Alert types: Scrape Failure (red), Pending Verifications (amber), Payment Disputes (red), Stale Jobs (yellow)
- Alerts appear in a dedicated section at top of dashboard
- Each alert has: icon, message, timestamp, action link
- Dismissible with "Mark as Read" (stored per admin user)
- Alert count shown as badge on sidebar Dashboard link

**Priority:** P0

---

### US-A08: Dashboard Quick Actions

**As an** admin,  
**I want to** perform common tasks directly from the dashboard,  
**So that** I don't waste time navigating to different modules for routine tasks.

**Acceptance Criteria:**
- Quick action buttons: "Verify Referrers" (with pending count), "Add Company", "Trigger Scrape", "View Transactions"
- Each button navigates to the relevant page
- Arranged in a grid below KPI cards

**Priority:** P1

---

### US-A09: Dashboard Activity Feed

**As an** admin,  
**I want to** see recent platform activity on the dashboard,  
**So that** I'm aware of what's happening on the platform.

**Acceptance Criteria:**
- Shows last 20 events: new user signups, scrape completions, referrer submissions, payments
- Each event has: icon, description, timestamp, actor (if applicable)
- "View All" link navigates to audit log
- Auto-refreshes every 60 seconds

**Priority:** P1

---

## Epic 3: User Management

---

### US-A10: User Directory

**As an** admin,  
**I want to** view a searchable, filterable list of all platform users,  
**So that** I can find and manage user accounts.

**Acceptance Criteria:**
- Paginated table (50 per page) with columns: Name, Email, Domain, Role, Subscription, Created, Last Login
- Search by name or email (debounced, 300ms)
- Filter by: Role (CANDIDATE/REFERRER/BOTH/ADMIN), Subscription (FREE/PREMIUM), Domain
- Sortable by any column
- Click row → navigate to User Detail
- URL query params reflect search/filter/sort state (shareable)

**Priority:** P0

---

### US-A11: User Detail View

**As an** admin,  
**I want to** view a user's complete profile and activity,  
**So that** I can make informed decisions about account management.

**Acceptance Criteria:**
- User profile section: name, email, image, role, domain, subscription status, dates (created, last login)
- Activity tabs:
  - **Resumes:** List of user's resumes and versions (links to EasyResume editor)
  - **Applications:** User's tracked applications with stages
  - **Saved Jobs:** Jobs the user has saved
  - **Referrals:** Referral requests sent and received
  - **Payments:** Transaction history
- Admin action buttons: Change Role, Toggle Subscription, Deactivate

**Priority:** P0

---

### US-A12: Change User Role

**As an** admin,  
**I want to** change a user's NeatBoard role,  
**So that** I can grant or revoke specific access levels.

**Acceptance Criteria:**
- Dropdown with roles: CANDIDATE, REFERRER, BOTH, ADMIN
- Confirmation modal: "Change role for {user.email} from {currentRole} to {newRole}?"
- Change takes effect immediately
- Admin cannot change their own role (prevents self-lockout)
- Action logged to audit trail (future)

**Priority:** P0

---

### US-A13: Manage User Subscription

**As an** admin,  
**I want to** view and modify a user's subscription status,  
**So that** I can grant premium access (e.g., for support cases or promotions).

**Acceptance Criteria:**
- Shows current: subscription status, expiration date, Stripe customer ID
- Actions: "Grant Premium" (set duration), "Revoke Premium", "Extend Subscription"
- Grant Premium opens date picker for expiration
- Change reflected immediately in user's access
- Confirmation required for revocation

**Priority:** P1

---

### US-A14: Deactivate User Account

**As an** admin,  
**I want to** deactivate a user's account,  
**So that** I can handle policy violations or user requests.

**Acceptance Criteria:**
- "Deactivate Account" button on User Detail page
- Confirmation modal with reason field (required)
- Deactivated users cannot log in
- User's data preserved (not deleted)
- "Reactivate" option available
- Deactivation reason stored and visible in admin

**Priority:** P1

---

## Epic 4: Company Management

---

### US-A15: Company Directory

**As an** admin,  
**I want to** view all companies with their status and job counts,  
**So that** I can manage the company roster.

**Acceptance Criteria:**
- Table columns: Logo, Name, Industry, ATS Type, ATS Identifier, Active Jobs, Status, Actions
- Search by company name
- Filter by: ATS Type, Tier, Status (Active/Inactive)
- Sort by name, job count, or date added
- "Add Company" button in header

**Priority:** P0

---

### US-A16: Add New Company

**As an** admin,  
**I want to** add a new company to the platform,  
**So that** the scraper starts fetching their jobs.

**Acceptance Criteria:**
- Form fields: Name (required), Slug (auto-generated from name, editable), Career Page URL, Logo URL, Industry (dropdown), Tier (TIER1/STANDARD/STARTUP), ATS Type (required, dropdown), ATS Identifier (required)
- Slug validation: unique, URL-safe
- ATS Identifier help text per ATS type (e.g., "For Greenhouse, use the board token from boards.greenhouse.io/{token}")
- "Test Connection" button — attempts an API call to verify the ATS identifier works
- On save: company created, initial scrape can be triggered immediately

**Priority:** P0

---

### US-A17: Edit Company

**As an** admin,  
**I want to** edit company details,  
**So that** I can fix incorrect data or update ATS configurations.

**Acceptance Criteria:**
- All fields from Add Company form, pre-filled
- "Test Connection" available for ATS identifier changes
- Save shows diff of changes before confirmation
- Company scrape history and stats shown alongside edit form

**Priority:** P0

---

### US-A18: Activate/Deactivate Company

**As an** admin,  
**I want to** toggle a company's active status,  
**So that** I can control which companies have their jobs scraped and displayed.

**Acceptance Criteria:**
- Toggle switch on company row and detail page
- Deactivating: stops scraping, hides jobs from listing (but preserves data)
- Activating: resumes scraping, shows jobs again
- Confirmation modal for deactivation: shows number of active jobs that will be hidden

**Priority:** P0

---

## Epic 5: Referrer Verification (Enhanced)

---

### US-A19: Enhanced Verification Queue

**As an** admin,  
**I want to** review pending referrers with more context,  
**So that** I can make faster, more informed verification decisions.

**Acceptance Criteria:**
- Pending verification section prominently displayed at top
- Each pending referrer shows: user email, company, job title, department, LinkedIn URL (clickable), skills, experience range, submission date, days pending
- Quick actions: "Approve" (green), "Reject" (red) with note
- Bulk actions: select multiple → approve/reject all
- SLA indicator: amber at 24h, red at 48h outstanding

**Priority:** P0

---

### US-A20: Referrer Directory (Admin)

**As an** admin,  
**I want to** view all referrers in one place with their performance data,  
**So that** I can manage the referrer ecosystem.

**Acceptance Criteria:**
- Table: Name, Email, Company, Status (badge), Active/Inactive, Monthly Slots (used/total), Total Referrals, Acceptance Rate
- Filter by: status (PENDING/VERIFIED/REJECTED), company, active/inactive
- Sort by: date submitted, acceptance rate, total referrals
- Click → navigate to Referrer Detail

**Priority:** P0

---

### US-A21: Referrer Detail View

**As an** admin,  
**I want to** see a referrer's complete profile and history,  
**So that** I can evaluate their activity and handle issues.

**Acceptance Criteria:**
- Profile section: all referrer fields, linked user info
- Request history: table of all referral requests received, with status, candidate, date
- Performance stats: acceptance rate, average response time, total referrals this month/all time
- Admin actions: toggle active/inactive, re-verify, delete profile

**Priority:** P0

---

## Epic 6: Scraper Operations

---

### US-A22: Scrape Health Dashboard

**As an** admin,  
**I want to** see the overall health of the scraping system at a glance,  
**So that** I can detect and resolve issues quickly.

**Acceptance Criteria:**
- Overall metrics: Total success rate (last 7 days), Total jobs scraped (last 24h), Active companies, Last scrape run
- Per-company status grid: company name, last scrape time, status (green/amber/red), job count
- Visual timeline: last 7 days of scrape results (chart)
- Failing companies highlighted at top

**Priority:** P0

---

### US-A23: Manual Scrape Trigger

**As an** admin,  
**I want to** trigger a scrape for a specific company or all companies,  
**So that** I can refresh job data on demand.

**Acceptance Criteria:**
- "Scrape All" button triggers scrape for all active companies
- Per-company "Scrape Now" button on company rows
- Loading indicator during scrape
- Result toast: "Scraped 150 jobs from Stripe (12 new, 3 updated)"
- Scrape log entry created automatically

**Priority:** P0

---

### US-A24: Scrape Log Viewer

**As an** admin,  
**I want to** view detailed scrape logs with filtering,  
**So that** I can debug scrape failures and monitor job ingestion.

**Acceptance Criteria:**
- Table: Company, Status (badge), Triggered By, Jobs Fetched/Inserted/Updated/Deactivated, Started, Duration, Error
- Filter by: company, status (SUCCESS/FAILED/PARTIAL/RUNNING), date range
- Sort by: date, company
- Click row → expand to show full error message
- Paginated (50 per page)

**Priority:** P0

---

## Epic 7: Financial Operations

---

### US-A25: Revenue Dashboard

**As an** admin,  
**I want to** see revenue metrics and trends,  
**So that** I can track the financial health of the platform.

**Acceptance Criteria:**
- KPI cards: Total Revenue (all-time), Monthly Revenue (current month), MRR, Active Subscribers
- Revenue breakdown: subscriptions vs. per-referral payments (chart)
- Trend chart: monthly revenue over last 12 months
- Comparison: current month vs. previous month (% change)

**Priority:** P0

---

### US-A26: Transaction Ledger

**As an** admin,  
**I want to** view all financial transactions,  
**So that** I can audit payments and handle disputes.

**Acceptance Criteria:**
- Table: Date, User (email), Type (subscription/referral), Amount, Status, Stripe Payment Intent ID
- Filter by: type, status (COMPLETED/PENDING/REFUNDED/FAILED), date range
- Search by user email or Stripe ID
- Click row → expand to show full transaction details
- "Process Refund" action on completed transactions

**Priority:** P0

---

### US-A27: Refund Management

**As an** admin,  
**I want to** process refunds for referral payments,  
**So that** I can handle user complaints and policy issues.

**Acceptance Criteria:**
- List of refund-eligible transactions (completed payments)
- "Refund" button with reason field (required)
- Partial refunds supported (amount field)
- Refund processed via Stripe API
- Refund status tracked: PENDING → COMPLETED
- Confirmation modal with amount and reason

**Priority:** P1

---

## Epic 8: Domain & Settings Management

---

### US-A28: Domain Whitelist Management

**As an** admin,  
**I want to** manage allowed email domains through a UI,  
**So that** I can control platform access without database queries.

**Acceptance Criteria:**
- Table: Domain, Label, Status (active/inactive), User Count, Date Added
- "Add Domain" button → modal with domain + label fields
- Toggle active/inactive per domain
- "Remove Domain" with confirmation showing affected user count
- Search domains
- Validation: domain format check, duplicate check

**Priority:** P0

---

### US-A29: Admin Role Management

**As a** super admin,  
**I want to** grant or revoke admin access for other users,  
**So that** I can delegate operational tasks safely.

**Acceptance Criteria:**
- Only accessible to `SUPER_ADMIN` role
- List of current admins with their role and last login
- "Add Admin" → search users by email → assign ADMIN or SUPER_ADMIN role
- "Revoke Admin" → sets role back to previous role (CANDIDATE/REFERRER/BOTH)
- Cannot revoke own super admin status
- Confirmation required for all changes

**Priority:** P0

---

### US-A30: Audit Log

**As a** super admin,  
**I want to** view a log of all admin actions,  
**So that** I have accountability and traceability for administrative operations.

**Acceptance Criteria:**
- Table: Timestamp, Admin (email), Action, Target (user/company/etc.), Details
- Action types: role_change, verification, deactivation, refund, company_create, domain_change, manual_scrape, config_update
- Filter by: action type, admin, date range
- Immutable (cannot be edited or deleted)
- Paginated with infinite scroll or pagination

**Priority:** P1

---

### US-A31: Platform Configuration

**As a** super admin,  
**I want to** adjust platform settings from the admin UI,  
**So that** I can tune the platform without code changes.

**Acceptance Criteria:**
- Configurable settings:
  - Referral pricing (per-referral fee, subscription monthly/annual price)
  - Matching threshold (minimum score to trigger notification)
  - Scrape interval (global default, per-company override)
  - Default monthly referral limit for new referrers
- Each setting shows current value, description, and last modified
- "Save" button with confirmation
- Settings stored in database (new `PlatformConfig` model)

**Priority:** P1

---

_Last updated: February 21, 2026_
