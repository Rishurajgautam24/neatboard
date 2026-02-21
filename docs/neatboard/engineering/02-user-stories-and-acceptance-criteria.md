# 02 — User Stories and Acceptance Criteria

> Full user story catalog for NeatBoard across all three pillars: Job Discovery, Application Tracking, and Referral Marketplace.

---

## Epic 1: Authentication and Access Control

---

### US-01: Domain-Restricted Access

**As a** job seeker,  
**I want to** sign in with my institutional/authorized email,  
**So that** I access a curated, domain-restricted job platform.

**Acceptance Criteria:**
- User can sign in via Google OAuth using Better Auth (already integrated)
- System extracts email domain on login
- Domain is checked against `AllowedDomain` table
- If domain not in whitelist → user sees `Access Denied` page with explanation
- If domain is whitelisted → user proceeds to NeatBoard onboarding or `/board`
- Admin can add/remove domains via seeded data or future admin UI
- Same session as EasyResume — no separate login

**Priority:** P0

---

### US-02: NeatBoard Role Assignment

**As a** platform,  
**I want to** assign a NeatBoard role to each user,  
**So that** candidates and referrers have different experiences.

**Acceptance Criteria:**
- User model extended with `neatboardRole` (CANDIDATE | REFERRER | BOTH)
- Default role on first NeatBoard visit = CANDIDATE
- Users can opt into Referrer role from profile settings
- Role stored in database, not session

**Priority:** P0

---

## Epic 2: Job Discovery

---

### US-03: Browse Job Listings

**As a** job seeker,  
**I want to** browse a paginated list of current job openings,  
**So that** I can discover relevant opportunities efficiently.

**Acceptance Criteria:**
- `/board/jobs` route renders paginated job listing (20 per page)
- Each job card shows: title, company, location, employment type, posted date
- Cards sorted by posted date (newest first) by default
- Page loads with ISR, refreshes every 30 minutes
- Empty state shown if no jobs match filters
- Works without authentication (public browsing), save/apply requires login

**Priority:** P0

---

### US-04: Search Jobs by Keyword

**As a** job seeker,  
**I want to** search for jobs by keyword,  
**So that** I find listings relevant to my target role.

**Acceptance Criteria:**
- Search input in job listing header
- Searches across job title and description fields using PostgreSQL FTS
- Results update on submit (not live)
- URL query param `?q=keyword` reflects search term (shareable)
- Returns paginated results
- No results state handled gracefully

**Priority:** P0

---

### US-05: Filter Jobs

**As a** job seeker,  
**I want to** filter jobs by multiple criteria,  
**So that** I only see listings that match my situation.

**Acceptance Criteria:**
- Filter options available: Location, Employment Type (Full-time, Contract, Internship), Experience Level, Department, Date Posted (Last 24h, Last 7 days, Last 30 days), Company
- Filters combinable (AND logic)
- Active filters shown as dismissible chips above results
- Filter state reflected in URL query params
- Filter panel mobile-collapsed, desktop-sidebar
- Clearing all filters returns full listing

**Priority:** P0

---

### US-06: View Job Detail

**As a** job seeker,  
**I want to** view the full details of a job posting,  
**So that** I can decide whether to apply.

**Acceptance Criteria:**
- `/board/jobs/[id]` route renders full job detail
- Shows: title, company (with logo if available), location, employment type, experience level, department, posted date, full description, requirements
- "Apply Externally" CTA button → opens ATS application URL in new tab
- "Save Job" button (authenticated only) → adds to saved list
- "Add to Tracker" button (authenticated only) → creates application record
- Breadcrumb: Board → Jobs → [Job Title]
- Job not found → graceful 404 page

**Priority:** P0

---

### US-07: Save a Job

**As an** authenticated job seeker,  
**I want to** save interesting jobs,  
**So that** I can review them later without losing track.

**Acceptance Criteria:**
- Save button on job card and job detail page
- Toggle behavior: saved → unsaved → saved
- Saved state reflected immediately (optimistic UI)
- Saved jobs accessible at `/board/saved`
- Cannot save the same job twice (DB unique constraint)
- Unsaving removes it from the saved list

**Priority:** P1

---

## Epic 3: Application Tracking

---

### US-08: Log a Job Application

**As a** job seeker,  
**I want to** log a job application to my tracker,  
**So that** I have a single place to manage my job search pipeline.

**Acceptance Criteria:**
- "Add to Tracker" on job detail page creates an Application record with default stage = APPLIED
- Manual add option at `/board/tracker` → form with: job title, company, URL (optional), date applied, initial stage
- Application appears in tracker immediately
- Duplicate check: warn if user already has this job tracked

**Priority:** P1

---

### US-09: View Application Pipeline

**As a** job seeker,  
**I want to** see all my applications organized by stage,  
**So that** I can quickly understand where I stand across companies.

**Acceptance Criteria:**
- `/board/tracker` renders a Kanban-style pipeline view
- Columns: Applied → Phone Screen → Interview → Offer → Rejected → Withdrawn
- Each card shows: company, job title, date, days since last update
- Column counts visible
- Dragging card between columns updates stage (or click-to-move for mobile)
- Date of stage change recorded automatically

**Priority:** P1

---

### US-10: Update Application Stage

**As a** job seeker,  
**I want to** move an application to a new stage,  
**So that** my tracker reflects the current state of each application.

**Acceptance Criteria:**
- Stage change via drag-and-drop (desktop) or select dropdown (mobile/detail view)
- Stage change timestamps recorded in history
- Application detail drawer slides in on card click
- Inside drawer: edit notes, view history, change stage, link resume version, open job URL

**Priority:** P1

---

### US-11: Add Notes to Application

**As a** job seeker,  
**I want to** add notes to an application,  
**So that** I can track context (recruiter name, interview feedback, follow-up needed).

**Acceptance Criteria:**
- Notes field in application detail drawer (rich text or plain text)
- Notes autosave (2s debounce — same pattern as EasyResume editor)
- Notes visible on card hover (truncated)

**Priority:** P1

---

### US-12: Link Resume Version to Application

**As a** job seeker,  
**I want to** link the specific resume version I submitted to an application,  
**So that** I know exactly what I sent for each role.

**Acceptance Criteria:**
- Inside application detail drawer: "Link Resume Version" selector
- Shows all resume versions from EasyResume (same user's data)
- One version can be linked per application
- Linked version shown on card with link to editor
- Cross-module integration: EasyResume versions → NeatBoard tracker

**Priority:** P1

---

## Epic 4: Referral Marketplace (Phase 2)

---

### US-13: Register as a Referrer

**As a** working professional,  
**I want to** register as a referrer on NeatBoard,  
**So that** I can help qualified candidates at my company.

**Acceptance Criteria:**
- "Become a Referrer" CTA from profile or board navigation
- Registration form: current company (linked to Company table), job title, department, LinkedIn URL
- Profile enters PENDING verification status
- Admin notified for manual review
- User sees "Under Review" state in their referrer dashboard
- Email confirmation sent on submission

**Priority:** P0 (Phase 2)

---

### US-14: Admin Verifies Referrer

**As an** admin,  
**I want to** review and verify referrer applications,  
**So that** only real company employees can offer referrals.

**Acceptance Criteria:**
- Admin route `/admin/referrers` lists all PENDING referrers
- Each entry shows: name, email, company, job title, LinkedIn URL, submission date
- Admin can APPROVE or REJECT with optional note
- On APPROVE: referrer profile goes ACTIVE, user notified by email
- On REJECT: user notified with reason, can reapply after 30 days
- Target SLA: < 48 hours

**Priority:** P0 (Phase 2)

---

### US-15: Set Referral Criteria

**As a** verified referrer,  
**I want to** define what kind of candidates I'm looking for,  
**So that** I receive only relevant referral requests.

**Acceptance Criteria:**
- Referrer can set: target skills (multi-select tag input), min/max years experience, monthly referral limit (1–10), availability status (Active/Inactive), optional notes for candidates
- Criteria saved and immediately live when status = Active
- Referrer can update criteria at any time
- Monthly limit resets automatically on the 1st of each month

**Priority:** P0 (Phase 2)

---

### US-16: Browse Referrer Directory

**As a** candidate,  
**I want to** browse available referrers,  
**So that** I can find people at companies I'm targeting.

**Acceptance Criteria:**
- `/board/referrals` shows a grid of active, verified referrers
- Each referrer card shows: company, department, criteria summary, availability, monthly slots remaining
- Referrer's personal identity (name, email) hidden until matched
- Filter by: company, skills required, experience range
- Search by company or skills

**Priority:** P0 (Phase 2)

---

### US-17: Request a Referral

**As a** candidate,  
**I want to** request a referral from a matching referrer,  
**So that** I can improve my chances of getting an interview.

**Acceptance Criteria:**
- "Request Referral" button on referrer card
- Candidate writes a short message (200 char limit)
- **If Premium subscriber:** request submitted immediately at no cost
- **If Free user:** payment prompt appears (Stripe Checkout)
- On payment confirmation OR premium check: request status = PENDING, both parties notified
- Referrer receives notification with candidate's resume summary (not full identity yet)
- Referrer can ACCEPT or DECLINE the request

**Priority:** P0 (Phase 2)

---

### US-18: Track Referral Status

**As a** candidate,  
**I want to** see the status of my referral requests,  
**So that** I know where each referral stands.

**Acceptance Criteria:**
- Referral requests shown in tracker under a "Referrals" tab or separate section
- Statuses: PENDING → ACCEPTED → REFERRED → INTERVIEW → OUTCOME
- Date of each status change shown
- On ACCEPTED: referrer's contact info shared with candidate
- Optional: candidate can mark final outcome (offer/rejected) for platform data

**Priority:** P0 (Phase 2)

---

### US-19: Subscribe to Premium Plan

**As a** candidate,  
**I want to** subscribe to a premium plan,  
**So that** I can access unlimited referrals without per-request fees.

**Acceptance Criteria:**
- `/board/pricing` page with: Free plan details, Monthly plan ($19.99/mo), Annual plan ($149.99/yr)
- Stripe Checkout integration
- On successful payment: user `subscriptionStatus` updated to PREMIUM, `subscriptionExpiresAt` set
- Subscription cancel flow via Stripe portal
- Expired subscriptions auto-downgrade to FREE

**Priority:** P1 (Phase 2)

---

## Epic 5: Cross-Cutting UX

---

### US-20: NeatBoard Onboarding

**As a** new user accessing NeatBoard for the first time,  
**I want to** understand what it offers,  
**So that** I can get value immediately.

**Acceptance Criteria:**
- First-time NeatBoard visitor (never visited `/board`) sees a welcome modal or intro screen
- 3-step overview: "Discover Jobs → Track Applications → Get Referred"
- "Get Started" CTA takes user directly to `/board/jobs`
- Onboarding only shown once (tracked via localStorage or user preference)

**Priority:** P1

---

### US-21: NeatBoard Navigation

**As a** user,  
**I want to** navigate between NeatBoard sections easily,  
**So that** I stay oriented within the platform.

**Acceptance Criteria:**
- Top-level nav from EasyResume updated to include "Board" link
- Within NeatBoard: side nav or top tabs for: Jobs, Saved, Tracker, Referrals
- Active section highlighted
- Breadcrumbs on detail pages
- Mobile: bottom tab bar for NeatBoard sections

**Priority:** P0
