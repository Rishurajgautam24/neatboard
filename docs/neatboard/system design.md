Good. Now we design this properly.

This is the **System Design Document** for Phase 1.
Scope remains: **Job Aggregation + Discovery only**.

---

# System Design Document

## Job Aggregation and Discovery Platform

Version 1.0

---

# 1. System Goals

Build a system that:

• Aggregates jobs reliably
• Scales to 100k plus listings
• Serves search under 2 seconds
• Supports 1k to 5k concurrent users
• Runs mostly serverless

Non Goals:

• Real time messaging
• Payments
• Referral logic
• ML ranking

---

# 2. High Level Architecture

Logical view:

```
Client (Browser)
      │
      ▼
Next.js App (Vercel)
      │
      ├── API Routes
      │
      ▼
PostgreSQL (Neon / Supabase)
      │
      ▼
Redis Queue (Upstash)
      │
      ▼
Scraper Worker (Railway)
      │
      ▼
External ATS APIs (Greenhouse, Lever)
```

---

# 3. Component Responsibilities

## 3.1 Client

Responsibilities:

• Render job listing
• Trigger search queries
• Save jobs
• Handle auth state

All heavy logic lives server side.

---

## 3.2 Application Layer

Next.js API Routes handle:

• Auth validation
• Search query construction
• Job pagination
• Save job logic
• Internal scrape trigger

Stateless. No session memory stored server side.

---

## 3.3 Database Layer

PostgreSQL is single source of truth.

Stores:

• Users
• Companies
• Jobs
• Saved Jobs

Read heavy workload.

Indexes critical.

---

## 3.4 Queue Layer

Upstash Redis queue:

• Holds scrape tasks
• Buffers spikes
• Ensures retry logic

Prevents scraper overload.

---

## 3.5 Worker Layer

Background service:

• Consumes queue
• Fetches ATS APIs
• Normalizes job objects
• Performs upsert
• Deactivates stale jobs

Stateless and horizontally scalable.

---

# 4. Detailed Data Flow

## 4.1 Job Scraping Flow

Step 1
Cron triggers /api/internal/scrape

Step 2
API pushes each active company_id into queue

Step 3
Worker consumes company_id

Step 4
Worker fetches ATS API JSON

Step 5
Transform into normalized structure

Step 6
Generate job hash

Step 7
Bulk upsert jobs

Step 8
Mark missing external_ids inactive

---

## 4.2 Search Flow

Step 1
User enters query

Step 2
Request hits /api/jobs/search

Step 3
Server constructs SQL query:

• Full text condition
• Filters
• Pagination

Step 4
Database returns rows

Step 5
API formats response

Step 6
Client renders list

---

## 4.3 Save Job Flow

Step 1
User clicks Save

Step 2
POST request

Step 3
Server validates JWT

Step 4
Insert into saved_jobs table

Step 5
Return success

---

# 5. Data Model Design Decisions

## 5.1 Why Hash For Deduplication

External IDs differ across sources.

Hash ensures:

• Same job scraped twice is not duplicated
• Cross source duplication minimized

Unique index on hash enforces constraint.

---

## 5.2 Why Full Text Search In DB

Advantages:

• No external dependency
• Lower cost
• Simpler infra

Limitation:

Ranking not advanced.

Upgrade path:

Move to Elasticsearch or Meilisearch later.

---

# 6. Scaling Strategy

## 6.1 Read Scaling

Phase 1:

Single primary DB.

Phase 2:

Add read replica.

Search queries routed to replica.

---

## 6.2 Scraper Scaling

Each worker handles one company at a time.

Horizontal scaling:

Increase worker replicas.

Queue ensures load distribution.

---

## 6.3 Database Scaling

Expected MVP:

• 100k jobs
• 1M search queries per month

Indexes required:

• GIN on tsvector
• Btree on posted_date
• Btree on location
• Unique on hash

If search slows:

• Partition jobs by posted_date
• Archive old jobs

---

# 7. Concurrency Model

## 7.1 API Layer

Stateless.
Each request independent.

Vercel handles autoscaling.

---

## 7.2 Worker Layer

Concurrency controlled by queue.

Max parallel jobs per worker set to 3.

Prevents:

• API rate limiting
• DB overload

---

## 7.3 Database Connections

Use connection pooling.

Prisma with pgBouncer recommended.

Prevents exhaustion in serverless environment.

---

# 8. Failure Handling

## 8.1 ATS Failure

If API fails:

• Retry 3 times
• Exponential backoff
• Log error
• Move to dead queue if persistent

---

## 8.2 Partial Scrape

If some jobs fail:

• Continue processing
• Mark stale jobs inactive only after full successful fetch

---

## 8.3 Database Failure

If upsert fails:

• Retry batch
• Log
• Do not crash worker

---

# 9. Performance Optimization Strategy

## 9.1 Query Optimization

Avoid select star.

Select required columns only.

Use explain analyze during development.

---

## 9.2 Caching

Short term:

Cache search results for 60 seconds.

Store in Redis.

Key format:

search:hash(query+filters+page)

---

## 9.3 Pagination

Use limit and offset initially.

When dataset grows:

Switch to cursor based pagination.

---

# 10. Security Model

## 10.1 Auth

Google OAuth.

Domain extracted.

Checked against whitelist table.

If not allowed:

Access denied.

---

## 10.2 API Protection

Internal scrape endpoint protected by:

Secret header token.

---

## 10.3 Rate Limiting

Apply rate limit on:

Search endpoint
Auth attempts

Use Upstash rate limiter.

---

# 11. Observability

Metrics to monitor:

• Jobs per company
• Scrape success rate
• Search latency
• DB CPU usage
• API error rate

Alert thresholds:

• Scrape success under 90 percent
• Search latency above 2 seconds

---

# 12. Capacity Planning

MVP capacity target:

Jobs: 100k
Users: 5k
Concurrent users: 200
Search QPS: 10 to 20

Database sizing:

2 vCPU
4GB RAM

Worker:

1 vCPU sufficient initially.

---

# 13. Future Evolution Path

After MVP stabilizes:

Step 1
Add application tracking tables.

Step 2
Introduce referral matching engine.

Step 3
Add subscription and billing service.

Step 4
Extract API into dedicated backend service.

---

# 14. Tradeoffs Made

Serverless API over dedicated Node server:

Pros
Lower cost
Faster iteration

Cons
Cold starts
Connection pooling complexity

Postgres FTS over Elastic:

Pros
Simple infra
Lower cost

Cons
Less advanced ranking

These are acceptable for MVP.

---

This system design gives you:

• Clear separation of concerns
• Controlled scaling
• Defined failure boundaries
• Upgrade paths

Next document we should write:

Formal PRD aligned with technical constraints.

Or

Deep dive into scraping engine design with schema mapping.

Tell me which one you want next.
