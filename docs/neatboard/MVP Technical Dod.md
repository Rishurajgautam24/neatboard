Perfect. We start disciplined.

Below is your **MVP Technical Document** for Phase 1.
Scope: **Job Board Only**. No referrals. No payments.

---

# MVP Technical Document

## Job Aggregation + Discovery Platform

Version 1.0
Target Timeline: 6 to 8 Weeks

---

# 1. MVP Goal

Build a scalable job board that:

• Aggregates jobs from structured ATS sources
• Normalizes and deduplicates listings
• Provides fast search and filters
• Supports domain restricted authentication
• Allows users to save jobs

Success Criteria:

• 10,000 active jobs
• Search latency under 2 seconds
• 1,000 authenticated users
• Stable scraping with less than 5 percent failure rate

---

# 2. Technical Scope

## Included

Authentication
Domain whitelist
Company ingestion
Automated scraping from ATS
Job normalization
Deduplication
Search and filtering
Saved jobs

## Excluded

Application tracking
Referral marketplace
Payments
Subscriptions
Admin dashboards beyond basic controls

---

# 3. Architecture Overview

Serverless first.

```
Next.js App Router
   │
   ├── API Routes
   │
   ├── PostgreSQL (Managed)
   │
   ├── Upstash Redis (Queue)
   │
   └── Background Worker Service
```

---

# 4. Technology Stack

Frontend
Next.js 14
TypeScript
Tailwind

Backend
Next.js Route Handlers
Prisma ORM

Database
PostgreSQL on Neon or Supabase

Queue
Upstash Redis

Scraping Worker
Node.js service with Axios
No Playwright in MVP

Auth
NextAuth with Google OAuth

Hosting
Vercel for app
Railway or Render for worker

Monitoring
Sentry

---

# 5. High Level System Components

## 5.1 Frontend Layer

Responsibilities:

• Render job listings
• Handle filters
• SSR for SEO
• Save job interaction
• Auth flows

Routes:

/login
/jobs
/jobs/[id]
/saved

Rendering Strategy:

• Job listing page uses ISR
• Job detail page uses dynamic rendering
• Search uses server side query

---

## 5.2 API Layer

Implemented inside Next.js.

Core Endpoints:

Authentication
GET /api/auth/me

Jobs
GET /api/jobs
GET /api/jobs/:id
GET /api/jobs/search

Saved Jobs
POST /api/jobs/:id/save
DELETE /api/jobs/:id/save
GET /api/saved

Internal Scraper Trigger
POST /api/internal/scrape

---

## 5.3 Background Worker

Responsibilities:

• Fetch jobs from ATS endpoints
• Normalize fields
• Generate hash
• Upsert jobs
• Mark inactive jobs

Triggered by:

• Scheduled cron every 6 hours
• Manual trigger endpoint

---

# 6. Database Schema For MVP

## Users

Fields:

id UUID
email unique
name
domain
role
created_at

Index on email

---

## Companies

id UUID
name
career_page_url
ats_type
logo_url
is_active

Index on ats_type

---

## Jobs

id UUID
company_id FK
external_id
title
location
employment_type
experience_level
description
application_url
posted_date
source
hash unique
is_active
created_at

Indexes:

company_id
posted_date
location
hash
GIN index on full text vector

---

## Saved Jobs

id UUID
user_id FK
job_id FK
created_at

Unique constraint on user_id and job_id

---

# 7. Job Aggregation Design

## 7.1 ATS Sources

Phase 1 supports:

Greenhouse
Lever

Both provide JSON APIs.

Avoid HTML scraping in MVP.

---

## 7.2 Data Flow

Step 1
Cron triggers scrape job

Step 2
Queue receives company_id

Step 3
Worker fetches jobs

Step 4
Normalize structure

Step 5
Generate deterministic hash

Step 6
Upsert into database

Step 7
Mark missing jobs inactive

---

## 7.3 Deduplication Strategy

Hash formula:

SHA256(title + company + location)

Database constraint:

Unique index on hash

Upsert logic:

If hash exists
Update record

Else
Insert new record

---

# 8. Search Design

Use PostgreSQL Full Text Search.

Add computed column:

tsvector

Indexed with GIN.

Search Query:

• Keyword search using plainto_tsquery
• Filter by location
• Filter by employment_type
• Filter by posted_date range

Pagination:

Limit 20 per page
Offset based

---

# 9. Authentication Design

Google OAuth via NextAuth.

On login:

• Extract email domain
• Check against whitelist table
• If not allowed, deny access

JWT stored in HTTP only cookie.

---

# 10. Performance Targets

Search under 2 seconds
API response under 500 ms
Scrape run under 2 minutes per company

Database tuned with:

• Proper indexes
• Query explain analysis
• Connection pooling

---

# 11. Observability

Track:

Jobs scraped per run
Scrape errors
Duplicate rate
Inactive job ratio
Search latency

Tools:

Sentry for error tracking
Structured logs

---

# 12. Deployment Strategy

Frontend
Deploy to Vercel

Database
Neon production instance

Worker
Railway background service

Environment variables managed in hosting dashboard.

---

# 13. Failure Handling

If ATS endpoint fails:

• Retry 3 times
• Log failure
• Skip company

If database write fails:

• Dead letter queue entry
• Alert log

---

# 14. Milestones

Week 1
Database schema
Auth setup
Company seed data

Week 2
Greenhouse integration
Basic listing UI

Week 3
Lever integration
Deduplication logic

Week 4
Search implementation
Filters

Week 5
Save job feature
Performance tuning

Week 6
Monitoring
Production deploy

---

# 15. Exit Criteria For MVP

System runs without manual intervention
Scraper stable for 7 consecutive days
Search reliable under moderate load
At least 10 companies integrated
10,000 jobs stored

