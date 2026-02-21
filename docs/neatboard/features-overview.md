# NeatBoard Features Overview

> Complete feature documentation for NeatBoard - Job Discovery and Application Tracking Platform

**Version:** 1.0  
**Last Updated:** February 2026  
**Status:** Phase 3 In Progress

---

## Table of Contents

1. [Platform Overview](#platform-overview)
2. [Completed Features](#completed-features)
3. [Feature Details](#feature-details)
4. [Technical Architecture](#technical-architecture)
5. [Integration Points](#integration-points)

---

## Platform Overview

NeatBoard is a curated job board integrated with EasyResume that aggregates jobs directly from company ATS systems (Greenhouse, Lever). It provides job discovery, application tracking, and a referral marketplace for domain-restricted users.

### Core Value Proposition

- **Reliable Data**: Jobs fetched from structured ATS APIs, not scraped HTML
- **Quality over Volume**: Curated companies, deduplicated listings
- **Application Tracking**: Kanban-style pipeline for managing applications
- **Referral Marketplace**: Connect candidates with verified referrers

---

## Completed Features

### Phase 0 - Foundation & Setup ✅

| Feature          | Status      | Description                                                                    |
| ---------------- | ----------- | ------------------------------------------------------------------------------ |
| Database Schema  | ✅ Complete | Prisma schema with all tables (Jobs, Companies, Applications, Referrers, etc.) |
| Authentication   | ✅ Complete | Google OAuth via Better Auth                                                   |
| Domain Whitelist | ✅ Complete | Email domain restriction for access control                                    |
| Middleware       | ✅ Complete | Route protection for /board/_ and /admin/_                                     |
| Layout Shell     | ✅ Complete | Board and Admin layouts with navigation                                        |

### Phase 1 - Job Discovery MVP ✅

| Feature            | Status      | Description                                              |
| ------------------ | ----------- | -------------------------------------------------------- |
| Greenhouse Scraper | ✅ Complete | Fetches jobs from Greenhouse ATS API                     |
| Lever Scraper      | ✅ Complete | Fetches jobs from Lever ATS API                          |
| Job Normalization  | ✅ Complete | Detects location type, employment type, experience level |
| Deduplication      | ✅ Complete | SHA-256 hash-based deduplication                         |
| Full-Text Search   | ✅ Complete | PostgreSQL tsvector with GIN index                       |
| Job Listing Page   | ✅ Complete | Paginated job cards with filters                         |
| Job Detail Page    | ✅ Complete | Full description, requirements, apply link               |
| Job Filters        | ✅ Complete | Location, type, level, company, date                     |
| Save Jobs          | ✅ Complete | Bookmark jobs for later                                  |
| Responsive Design  | ✅ Complete | Mobile-first with Swiss Knife theme                      |

### Phase 2 - Application Tracker ✅

| Feature              | Status      | Description                                           |
| -------------------- | ----------- | ----------------------------------------------------- |
| Kanban Board         | ✅ Complete | 6-stage pipeline (Applied → Offer/Rejected/Withdrawn) |
| Drag & Drop          | ✅ Complete | Move applications between stages                      |
| Application Details  | ✅ Complete | Slide-over panel with full context                    |
| Notes Autosave       | ✅ Complete | Debounced save (2s delay)                             |
| Follow-up Dates      | ✅ Complete | Set reminders for follow-ups                          |
| Stage History        | ✅ Complete | Track all stage changes with timestamps               |
| Manual Applications  | ✅ Complete | Add applications for external jobs                    |
| Add from Job Page    | ✅ Complete | One-click add from job detail                         |
| Duplicate Prevention | ✅ Complete | Cannot add same job twice                             |

### Phase 3 - Referral Marketplace (Partial)

| Feature               | Status      | Description                                 |
| --------------------- | ----------- | ------------------------------------------- |
| Referrer Registration | ✅ Complete | Users can register as referrers             |
| Admin Verification    | ✅ Complete | Admin approve/reject referrers              |
| Referrer Profile      | ✅ Complete | Company, title, skills, experience criteria |
| Referrer Directory    | ✅ Complete | Browse verified referrers (anonymized)      |
| Directory Filters     | ✅ Complete | Filter by company, skill                    |
| Slot Availability     | ✅ Complete | Shows available referral slots              |
| Matching Engine       | 🔲 Pending  | Score-based matching                        |
| Referral Requests     | 🔲 Pending  | Request + payment flow                      |
| Referrer Dashboard    | 🔲 Pending  | Manage incoming requests                    |

---

## Feature Details

### 1. Job Scraper System

**Purpose**: Fetch jobs from company ATS APIs and store in database

**Supported ATS Platforms**:

- **Greenhouse**: `boards-api.greenhouse.io/v1/boards/{token}/jobs`
- **Lever**: `api.lever.co/v0/postings/{slug}`

**Data Flow**:

```
Trigger → Adapter → Normalizer → Deduplication → Database → ScrapeLog
```

**Normalization Rules**:

- Location Type: Remote/Hybrid/On-site (keyword detection)
- Employment Type: Full-time/Part-time/Contract/Internship/Freelance
- Experience Level: Entry/Mid/Senior/Lead/Executive (title parsing)

**Deduplication**:

- Hash: `SHA256(title + companyId + location)`
- Upsert on conflict

**Inactive Job Handling**:

- Jobs not in API response marked as `isActive: false`

---

### 2. Job Discovery

**Pages**:

- `/board/jobs` - Job listing with search and filters
- `/board/jobs/[jobId]` - Job detail with apply link
- `/board/saved` - Saved jobs list

**Search**:

- Full-text search on title and description
- PostgreSQL `tsvector` with GIN index
- Query parsing for multi-word search

**Filters**:
| Filter | Type | Description |
|--------|------|-------------|
| Location | Text | Partial match on location field |
| Location Type | Select | Remote/Hybrid/On-site |
| Employment Type | Select | Full-time/Part-time/etc. |
| Experience Level | Select | Entry/Mid/Senior/etc. |
| Company | Select | Filter by company |
| Posted After | Date | Jobs posted after date |

**Job Card Display**:

- Title, Company, Location
- Employment type, Experience level
- Posted date
- Save/Track buttons

---

### 3. Application Tracker

**Pages**:

- `/board/tracker` - Kanban board

**Pipeline Stages**:

1. **Applied** - Initial application submitted
2. **Phone Screen** - Phone/initial interview scheduled
3. **Interview** - On-site or video interviews
4. **Offer** - Received job offer
5. **Rejected** - Application declined
6. **Withdrawn** - Candidate withdrew

**Features**:

- Drag-and-drop stage changes
- Stage change history with timestamps
- Notes with autosave (2s debounce)
- Follow-up date reminders
- Manual application entry (for external jobs)
- Link to job posting

---

### 4. Referrer System

**Pages**:

- `/board/referrer` - Register as referrer / View profile
- `/board/referrals` - Browse referrers
- `/board/referrals/[id]` - Referrer detail
- `/admin/referrers` - Admin verification queue

**Referrer Profile Fields**:
| Field | Type | Description |
|-------|------|-------------|
| Company | Required | Where the referrer works |
| Job Title | Required | Current role |
| Department | Optional | Team/department |
| LinkedIn URL | Optional | For verification |
| Target Skills | Required | Skills they can refer for |
| Min/Max Experience | Required | Experience range they prefer |
| Monthly Limit | Required | Max referrals per month |
| Notes | Optional | Additional criteria |

**Verification Flow**:

```
User Registers → PENDING → Admin Reviews → VERIFIED/REJECTED
```

**Directory Display**:

- Anonymized (no name/email shown)
- Company, title, skills
- Available slots
- LinkedIn verification link

---

## Technical Architecture

### Tech Stack

| Layer     | Technology                               |
| --------- | ---------------------------------------- |
| Framework | Next.js 16 (App Router)                  |
| Database  | PostgreSQL (Neon)                        |
| ORM       | Prisma                                   |
| Auth      | Better Auth (Google OAuth)               |
| Styling   | Tailwind CSS + Swiss Knife Design System |
| Icons     | Lucide React                             |
| Language  | TypeScript                               |

### Database Schema

**Core Tables**:

- `users` - User accounts with NeatBoard roles
- `companies` - Company data with ATS identifiers
- `jobs` - Job listings with FTS support
- `saved_jobs` - User bookmarks
- `applications` - Application tracker entries
- `application_stage_history` - Stage change logs
- `referrer_profiles` - Referrer registration
- `referral_requests` - Referral request records
- `referral_matches` - Matching engine results
- `scrape_logs` - Scraper execution logs
- `allowed_domains` - Domain whitelist

### API Structure

```
/api
├── /board
│   ├── /jobs                    # Job listing & detail
│   ├── /saved                   # Saved jobs
│   ├── /applications            # Application tracker
│   ├── /referrals               # Referrer directory
│   └── /referrer                # Referrer profile
├── /admin
│   └── /referrers               # Admin verification
└── /internal
    └── /scrape                  # Scraper trigger
```

---

## Integration Points

### EasyResume Integration

| Feature        | Description                                        |
| -------------- | -------------------------------------------------- |
| Shared Auth    | Same user session across both products             |
| Welcome Page   | Post-login product selection                       |
| Resume Linking | Applications can link to resume versions (planned) |
| Navigation     | Header links between products                      |

### Swiss Knife Design System

| Element        | Values                    |
| -------------- | ------------------------- |
| Background     | `bg-paper` (#fdfbf7)      |
| Primary Text   | `text-ink` (#0a0a0a)      |
| Secondary Text | `text-graphite` (#4a4a4a) |
| Accent         | `text-signal` (#ff6b35)   |
| Border         | `border-ash` (#e5e0d8)    |
| Heading Font   | Space Grotesk             |
| Body Font      | IBM Plex Mono             |

---

## File Structure

```
src/
├── app/
│   ├── (board)/                 # NeatBoard pages
│   │   ├── layout.tsx           # Board shell with nav
│   │   └── board/
│   │       ├── jobs/            # Job listing & detail
│   │       ├── saved/           # Saved jobs
│   │       ├── tracker/         # Application tracker
│   │       ├── referrals/       # Referrer directory
│   │       └── referrer/        # Referrer registration
│   ├── (admin)/                 # Admin pages
│   │   ├── layout.tsx           # Admin shell
│   │   └── admin/referrers/     # Verification queue
│   └── api/                     # API routes
├── components/
│   └── board/
│       ├── jobs/                # Job components
│       ├── tracker/             # Tracker components
│       └── referrer/            # Referrer components
├── modules/
│   ├── job/                     # Job service
│   ├── application/             # Application service
│   ├── referrer/                # Referrer service
│   ├── company/                 # Company service
│   ├── domain/                  # Domain service
│   └── scraper/                 # Scraper service
└── actions/
    └── auth.actions.ts          # Auth utilities
```
