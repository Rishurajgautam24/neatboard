Perfect. Now we formalize the **High Level Architecture with Scaling Strategy**.

This focuses on:

• Clear component boundaries
• Traffic flow
• Scaling points
• Failure isolation
• Evolution path

Scope remains: **Job Aggregation + Discovery MVP**

---

# High Level Architecture Document

## Job Aggregation Platform

Version 1.0

---

# 1. Architecture Overview

## Logical Architecture

```
                ┌────────────────────┐
                │      Browser       │
                └──────────┬─────────┘
                           │ HTTPS
                           ▼
                ┌────────────────────┐
                │   Next.js App      │
                │  (Vercel Edge)     │
                └──────────┬─────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
  Auth Handler        Jobs API         Internal Scrape API
        │                  │                  │
        └──────────┬───────┴──────────┬───────┘
                   ▼                  ▼
            PostgreSQL           Redis Queue
         (Neon / Supabase)        (Upstash)
                   ▲                  │
                   │                  ▼
                   │           Scraper Worker
                   │          (Railway Service)
                   │                  │
                   └──────────────► ATS APIs
                                  (Greenhouse, Lever)
```

---

# 2. Layered Architecture

## 2.1 Presentation Layer

Next.js App Router

Responsibilities:

• Render UI
• Handle SSR
• Trigger API requests
• Manage auth state

Scales automatically via Vercel.

---

## 2.2 Application Layer

Next.js Route Handlers

Responsibilities:

• Query building
• Validation
• Auth enforcement
• Pagination logic

Stateless design.
No in memory sessions.

---

## 2.3 Data Layer

PostgreSQL

Single source of truth.

Handles:

• Job storage
• Search
• Users
• Saved jobs

Optimized with indexes.

---

## 2.4 Async Processing Layer

Redis Queue + Worker

Purpose:

• Decouple scraping from API
• Prevent API slowdown
• Control concurrency

Worker pulls jobs from queue.

---

# 3. Traffic Patterns

## 3.1 Read Heavy System

Expected ratio:

Read requests: 95 percent
Write requests: 5 percent

Reads include:

• Job listing
• Search
• Job detail
• Saved jobs

Writes include:

• Save job
• Scraper upsert

Design optimized for read performance.

---

# 4. Scaling Strategy

We define scaling by layer.

---

# 4.1 Frontend Scaling

Hosted on Vercel.

Scaling behavior:

• Automatic horizontal scaling
• Edge caching
• ISR for job listing

No manual scaling required.

Bottleneck risk:

Cold start on heavy SSR.

Mitigation:

Use static rendering where possible.

---

# 4.2 API Scaling

Runs inside Next.js.

Stateless.

Scaling mechanism:

Auto horizontal scaling via Vercel.

Risk:

Database connection exhaustion.

Mitigation:

Use connection pooling via pgBouncer.
Limit Prisma pool size.

---

# 4.3 Database Scaling

Phase 1 Capacity:

• 100k jobs
• 5k users
• 20 search QPS

Indexes required:

• GIN index on full text vector
• Btree on posted_date
• Btree on location
• Unique index on hash

---

## Scaling Phase 2

If search latency rises:

Step 1
Add read replica.

Route search queries to replica.

Step 2
Archive jobs older than 90 days.

Step 3
Partition jobs table by month.

---

# 4.4 Scraper Scaling

Initial:

Single worker instance.

Each job:

Processes one company at a time.

If companies increase:

Scale by:

• Increasing worker replicas
• Queue distributes load

Concurrency control:

Max 3 parallel scrape tasks per worker.

Prevents ATS rate limit violations.

---

# 4.5 Queue Scaling

Upstash Redis is managed.

Handles burst loads.

If queue grows:

Increase worker count.

Queue decouples ingestion from storage.

---

# 5. Failure Isolation

## If ATS API fails

Impact:

Scraper job fails.

Does not affect:

• User search
• Frontend

---

## If Worker Crashes

Impact:

Scraping paused.

Does not affect:

• User browsing

Recovery:

Worker restarts automatically.

---

## If Database Slows

Impact:

Search latency increases.

Mitigation:

Add read replica.
Optimize queries.

---

## If Redis Fails

Impact:

Scrape scheduling blocked.

Does not affect:

User read operations.

---

# 6. Data Flow At Scale

When companies scale from 10 to 200:

Cron pushes 200 jobs into queue.

Queue distributes across workers.

Workers fetch structured ATS APIs.

Bulk upsert with transactions.

Database handles write spikes during scrape window.

Outside scrape windows:

System is read dominant.

---

# 7. Capacity Projection

Initial State:

Jobs: 10k
Companies: 10
Users: 1k

Growth State:

Jobs: 200k
Companies: 200
Users: 25k
Search QPS: 100

At this level:

• Add read replica
• Increase worker replicas
• Introduce caching for popular queries

---

# 8. Caching Strategy

Short Term Cache:

Redis cache for search results.

TTL: 60 seconds.

Cache Key:

search:hash(query+filters+page)

---

Long Term:

Edge caching for:

• Job listing page
• Company pages

---

# 9. Security Architecture

Authentication:

Google OAuth
JWT in HTTP only cookie

Authorization:

Domain whitelist enforced at login.

Internal APIs:

Protected by secret token.

Rate limiting:

Search endpoint rate limited via Redis.

---

# 10. Evolution Architecture

When referral system is added:

Extract API into dedicated backend service.

New components:

• Matching engine service
• Payment service
• Notification service

Current architecture supports modular extension.

---

# 11. Architecture Principles Used

• Stateless API layer
• Async ingestion
• Read optimized database
• Clear separation of sync and async workloads
• Scale horizontally before vertically

---

# 12. Final Architecture Summary

MVP is:

Simple
Serverless heavy
Cost efficient
Horizontally scalable

Scales by:

1. Increasing worker replicas
2. Adding DB read replicas
3. Introducing caching
4. Partitioning data

No major rewrite required to grow to mid scale.

---

Now you have:

• PRD
• MVP Technical Doc
• System Design
• High Level Architecture

If you want next, we can:

• Create infra cost estimation
• Convert this into investor ready technical summary
• Break into sprint tickets
• Or design scraping adapter layer in depth

Your move.
