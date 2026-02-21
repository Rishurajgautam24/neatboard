# Product Requirements Document (PRD)

## Job Aggregation, Application Tracking \& Referral Platform

**Version:** 2.0
**Date:** February 18, 2026
**Status:** Draft
**Author:** Product Manager

***

## 1. Executive Summary

This document outlines requirements for an integrated job platform combining **job aggregation**, **application tracking**, and a **B2B2C referral marketplace**. The platform serves job seekers with curated opportunities while enabling verified professionals to offer referral services, monetized through a subscription or per-transaction model.

***

## 2. Objectives

| Objective | Description | Success Metric |
| :-- | :-- | :-- |
| **Centralized Job Discovery** | Aggregate jobs from curated companies | 10,000+ active listings in 3 months |
| **Domain-Restricted Access** | Secure access via approved email domains | 100% unauthorized access blocked |
| **Application Management** | Track job applications through pipeline | 70% of active users track 5+ applications |
| **Referral Marketplace** | Connect verified referrers with candidates | 500+ successful referrals in 6 months |
| **Platform Monetization** | Generate revenue via subscriptions \& per-referral fees | \$10K MRR by Month 6 |


***

## 3. Target Users

### Primary Users

- **Job Seekers:** Domain-authorized users seeking opportunities and referrals
- **Referrers:** Working professionals (internal + external) willing to refer qualified candidates


### Secondary Users

- **Career counselors** assisting candidates
- **Platform admins** managing verification and operations

***

## 4. Functional Requirements

### 4.1 Authentication \& Access Control

| Feature | Requirement | Priority |
| :-- | :-- | :-- |
| Google OAuth | Sign in via Google account | P0 |
| Domain Whitelist | Pre-configured domains only | P0 |
| User Role Management | Job Seeker vs. Referrer vs. Both | P0 |
| Session Management | Secure JWT with refresh | P0 |


***

### 4.2 Job Aggregation Engine

| Feature | Requirement | Priority |
| :-- | :-- | :-- |
| Company Import | Load existing company dataset | P0 |
| Automated Scraping | 6-12 hour intervals per company | P0 |
| Data Normalization | Standardize titles, locations, descriptions | P0 |
| Deduplication | Prevent duplicate listings | P1 |
| ATS Support | Greenhouse, Lever, Workday, Taleo | P0 |


***

### 4.3 Job Discovery Portal

**Filters:** City, State, Country, Remote/Hybrid/Onsite, Role Type (Full-time, Contract, Internship), Experience Level, Department, Date Posted

**Features:**

- Card-based job listings
- Save jobs for later
- Share via link
- External application redirect

***

### 4.4 Application Tracking System

| Feature | Description | Priority |
| :-- | :-- | :-- |
| Application Logging | Manual entry of applications | P0 |
| Pipeline Stages | Applied → Phone Screen → Interview → Offer → Rejected | P0 |
| Status Updates | Move applications with date tracking | P0 |
| Notes \& Documents | Upload resume, cover letter, notes | P1 |
| Reminders | Follow-up date alerts | P1 |
| Dashboard | Visual pipeline view | P0 |


***

### 4.5 Referral Platform (NEW)

#### 4.5.1 Onboarding Referrers

| Feature | Requirement | Priority |
| :-- | :-- | :-- |
| Referrer Registration | Separate flow for referrer sign-up | P0 |
| Profile Creation | Company, role, department, LinkedIn | P0 |
| Verification | Manual review by admin team | P0 |
| Referrer Dashboard | View requests, earnings (if applicable), limits | P0 |
| Availability Toggle | Active/Inactive status | P1 |

#### 4.5.2 Referral Criteria Management

| Field | Description | Example |
| :-- | :-- | :-- |
| Target Skills | Tech stack, tools, competencies | React, Python, AWS, Product Management |
| Experience Range | Years of experience | 2-5 years, 5-8 years |
| Candidate Limit | Max referrals per month | 5 per month |
| Additional Notes | Specific preferences | "Looking for backend engineers only" |

#### 4.5.3 Matching \& Workflow

**Step 1: Referrer Sets Criteria**

- Referrer creates/updating referral profile with skills, experience, limits
- Status: Active (visible to candidates)

**Step 2: Candidate Discovery**

- Candidates browse available referrers
- Filter referrers by: Company, Skills, Experience Match, Availability
- View referrer profile (anon or limited info until matched)

**Step 3: Match Notification**

- Platform identifies matching candidates from user base
- Notification sent: "A referrer at [Company] is looking for [Your Skillset]"
- Candidate views: Referrer criteria match, company info, role context

**Step 4: Candidate Interest \& Payment**

- Candidate expresses interest (Yes/No)
- **If Candidate has Active Subscription:** Referral fee = \$0
- **If Candidate is Free User:** Pay per-referral fee (e.g., \$25-\$100)
- Payment processed via integrated gateway

**Step 5: Referral Execution**

- Upon payment confirmation, both parties notified
- Contact details shared (email or in-app messaging)
- Referral tracker created in candidate's dashboard


#### 4.5.4 Post-Referral Management

| Feature | Description | Priority |
| :-- | :-- | :-- |
| Referral Status Tracking | Pending → Referred → Interview → Outcome | P0 |
| Communication Channel | In-app messaging or email bridge | P1 |
| Referrer Feedback | Did candidate get interview? (Optional) | P2 |
| Candidate Review | Rate referrer experience | P2 |
| Dispute Handling | Admin interface for issues | P1 |

#### 4.5.5 Monetization Rules

| User Type | Access | Cost |
| :-- | :-- | :-- |
| Free Candidate | Can browse, pay per referral | \$X per referral |
| Premium Candidate | Unlimited referrals included | \$Y/month or \$Z/year |
| Referrer | Free to list, no payment from platform | N/A |

**Pricing Tiers (Suggested):**

- Per Referral: \$29-\$99 (based on company tier)
- Monthly Premium: \$19.99 (5 referrals/month)
- Annual Premium: \$149.99 (unlimited referrals)

***

## 5. Non-Functional Requirements

### 5.1 Performance

- Search results: <2s
- Page load: <3s
- Concurrent users: 1,000+


### 5.2 Security

- PCI-DSS compliance for payments
- OAuth 2.0 encryption
- Referrer verification data protection


### 5.3 Scalability

- Queue-based matching engine (Redis/Bull)
- Horizontal scraper scaling
- CDN for static assets


### 5.4 Availability

- 99.5% uptime
- Graceful degradation

***

## 6. Data Model (Simplified)

```
User
├── id (UUID)
├── email (unique, domain-restricted)
├── name
├── role (CANDIDATE, REFERRER, BOTH)
├── subscription_status (FREE, PREMIUM)
├── subscription_expires_at
└── created_at

Company
├── id (UUID)
├── name
├── career_page_url
├── industry
└── tier (FAANG, STARTUP, MIDSIZE)

Job
├── id (UUID)
├── company_id (FK)
├── title
├── location
├── role_type
├── experience_level
├── posted_date
└── is_active

Application
├── id (UUID)
├── user_id (FK)
├── job_id (FK)
├── stage
├── applied_date
└── notes

ReferrerProfile
├── id (UUID)
├── user_id (FK)
├── company_id (FK)
├── job_title
├── department
├── linkedin_url
├── verification_status (PENDING, VERIFIED, REJECTED)
├── is_active
├── target_skills[] (JSON array)
├── min_experience (years)
├── max_experience (years)
├── monthly_limit (int)
├── referrals_this_month (int)
└── created_at

ReferralRequest
├── id (UUID)
├── referrer_id (FK)
├── candidate_id (FK)
├── status (PENDING, PAID, CONNECTED, COMPLETED, CANCELLED)
├── payment_amount
├── payment_status (PENDING, COMPLETED, REFUNDED)
├── payment_method
├── candidate_message
├── created_at
└── completed_at

ReferralMatch
├── id (UUID)
├── referrer_id (FK)
├── candidate_id (FK)
├── match_score (0-100)
├── notification_sent
├── candidate_responded
└── created_at
```


***

## 7. User Flows

### 7.1 Referrer Onboarding Flow

1. Click "Become a Referrer"
2. Complete profile (Company, Role, LinkedIn)
3. Set criteria (Skills, Experience, Monthly limit)
4. Submit for verification
5. **Admin:** Manual review → Approve/Reject
6. If approved: Profile goes live

### 7.2 Candidate → Referral Request Flow

1. Candidate receives notification: "Referrer match at [Company]"
2. Views referrer profile and criteria
3. Clicks "Request Referral"
4. **If Premium:** Auto-approved, contact shared
5. **If Free:** Payment page → Enter card details → Process payment
6. Upon success: Both parties notified with contact info
7. Referral appears in both dashboards

### 7.3 Matching Engine Flow

1. New referrer onboarded with criteria
2. System queries candidate database for matching profiles
3. Ranks matches by skill overlap, experience fit
4. **If Top Match (>80%):** Immediate notification to candidate
5. **Else:** Batch weekly digest of new referrer matches

***

## 8. Success Metrics \& KPIs

| Metric | Target | Timeline |
| :-- | :-- | :-- |
| Active Referrers | 100+ | Month 3 |
| Referral Conversion Rate | 15% (interview secured) | Month 6 |
| Referral Revenue | \$10K MRR | Month 6 |
| Premium Conversion | 20% of free users | Month 6 |
| Match Accuracy | 70% candidate satisfaction | Month 4 |
| Admin Verification Time | <48 hours | Ongoing |


***

## 9. Phased Implementation Plan

### Phase 1: Foundation (Weeks 1-6)

- [ ] Auth \& domain restriction
- [ ] Company data import
- [ ] Basic job scraper (10 companies)
- [ ] Job listing + filters (City, Role Type)
- [ ] Simple application tracking


### Phase 2: Referral MVP (Weeks 7-12)

- [ ] Referrer registration flow
- [ ] Manual verification admin panel
- [ ] Referrer profile creation (skills, experience, limits)
- [ ] Basic matching algorithm
- [ ] Candidate notification system
- [ ] Payment integration (Stripe)
- [ ] Referral connection workflow


### Phase 3: Enhanced Features (Weeks 13-18)

- [ ] Advanced matching (ML-based scoring)
- [ ] In-app messaging system
- [ ] Referral status tracking
- [ ] Review/rating system
- [ ] Subscription billing system
- [ ] Referrer analytics dashboard


### Phase 4: Scale \& Optimize (Weeks 19-24)

- [ ] Expand to 100+ referrers
- [ ] Automated matching improvements
- [ ] Mobile app (PWA or native)
- [ ] Enterprise features (bulk referrals)

***

## 10. Admin Requirements

| Feature | Description |
| :-- | :-- |
| Verification Queue | View pending referrer applications, approve/reject with notes |
| Manual Matching | Force-match candidates to referrers if needed |
| Payment Dashboard | View all transactions, refunds, revenue reports |
| Dispute Resolution | Handle complaints from either party |
| Content Moderation | Monitor reviews and communications |
| Analytics | Conversion funnels, referrer performance, revenue metrics |


***

## 11. Open Questions for Future Releases

1. **International expansion:** Multi-currency support for referrers in different countries?
2. **Enterprise sales:** Bulk referral packages for bootcamps/universities?
3. **Success fees:** Charge additional fee if candidate gets hired?
4. **Referrer incentives:** Should referrers ever be paid for successful referrals?
5. **Video intros:** Allow candidates to submit 60-sec video pitches?

***

Now, here is the **MVP Tech Document**:

***

# MVP Technical Document

## Job Platform + Referral Marketplace

**Version:** 1.0
**Date:** February 18, 2026
**Status:** Draft
**Target:** MVP Launch (Week 12)

***

## 1. Architecture Overview

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Next.js App   │◄────►│  Node.js API    │◄────►│  PostgreSQL     │
│   (Frontend)    │      │  (REST/GraphQL) │      │  (Primary DB)   │
└─────────────────┘      └────────┬────────┘      └─────────────────┘
                                  │
                         ┌────────┴────────┐
                         │  Redis (Bull)   │
                         │  Job Queue      │
                         └────────┬────────┘
                                  │
┌─────────────────┐      ┌────────┴────────┐      ┌─────────────────┐
│  Python Worker  │◄────►│  Scraping Queue │      │  Stripe API     │
│  (Scrapers)     │      │  (Bull)         │      │  (Payments)     │
└─────────────────┘      └─────────────────┘      └─────────────────┘
```


***

## 2. Technology Stack

| Layer | Technology | Rationale |
| :-- | :-- | :-- |
| **Frontend** | Next.js 14 + TypeScript | SSR for SEO, Vercel hosting, React ecosystem |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid UI development, consistent design |
| **Backend** | Node.js + Express | JavaScript ecosystem, async I/O, large talent pool |
| **Database** | PostgreSQL | ACID compliance, JSON support, full-text search |
| **ORM** | Prisma | Type-safe queries, migration management |
| **Queue** | Redis + Bull | Reliable job processing, rate limiting |
| **Scraping** | Python + Playwright | Browser automation, headless Chrome |
| **Auth** | Google OAuth 2.0 | Secure, familiar UX, domain verification |
| **Payments** | Stripe | PCI compliance, subscription management |
| **Search** | PostgreSQL FTS (Phase 1) | Simple setup, upgrade to Algolia later |
| **Hosting** | Vercel (FE) + Railway/Render (BE) | Cost-effective, auto-scaling |
| **Monitoring** | Sentry + LogRocket | Error tracking, session replay |


***

## 3. Database Schema (MVP)

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) CHECK (role IN ('CANDIDATE', 'REFERRER', 'BOTH', 'ADMIN')),
    domain VARCHAR(100) NOT NULL,
    subscription_status VARCHAR(50) DEFAULT 'FREE',
    subscription_expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    career_page_url VARCHAR(500),
    logo_url VARCHAR(500),
    industry VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE
);

-- Jobs table
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id),
    title VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    role_type VARCHAR(50),
    experience_level VARCHAR(50),
    description TEXT,
    requirements TEXT,
    application_url VARCHAR(500),
    posted_date DATE,
    scraped_at TIMESTAMP DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    job_id UUID REFERENCES jobs(id),
    stage VARCHAR(50) DEFAULT 'APPLIED',
    applied_date TIMESTAMP DEFAULT NOW(),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Referrer Profiles table
CREATE TABLE referrer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) UNIQUE,
    company_id UUID REFERENCES companies(id),
    job_title VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    linkedin_url VARCHAR(500),
    verification_status VARCHAR(50) DEFAULT 'PENDING',
    is_active BOOLEAN DEFAULT FALSE,
    target_skills JSONB DEFAULT '[]',
    min_experience INTEGER DEFAULT 0,
    max_experience INTEGER DEFAULT 50,
    monthly_limit INTEGER DEFAULT 5,
    referrals_this_month INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Referral Requests table
CREATE TABLE referral_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID REFERENCES users(id),
    candidate_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'PENDING',
    payment_amount INTEGER, -- in cents
    payment_status VARCHAR(50) DEFAULT 'PENDING',
    payment_intent_id VARCHAR(255),
    candidate_message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

-- Referral Matches table (for notifications)
CREATE TABLE referral_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID REFERENCES users(id),
    candidate_id UUID REFERENCES users(id),
    match_score INTEGER, -- 0-100
    notification_sent BOOLEAN DEFAULT FALSE,
    candidate_responded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
```


***

## 4. API Endpoints (MVP)

### Authentication

```
POST /api/auth/google
POST /api/auth/callback
POST /api/auth/logout
GET  /api/auth/me
```


### Jobs

```
GET  /api/jobs
GET  /api/jobs/:id
GET  /api/jobs/search?q=keyword&location```

