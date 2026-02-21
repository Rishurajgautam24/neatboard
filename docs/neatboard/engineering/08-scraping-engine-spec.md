# 08 — Scraping Engine Specification

> Detailed technical spec for the background job aggregation worker: architecture, ATS adapter design, normalization pipeline, deduplication, error handling, and operational controls.

---

## 1. Overview

The scraping engine is a standalone Node.js TypeScript service deployed on Railway. It runs outside the Next.js app, decoupled via a Redis-backed Bull queue (Upstash). It shares the same PostgreSQL database and Prisma schema.

**Purpose:** Reliably fetch, normalize, deduplicate, and store job listings from structured ATS APIs on a recurring schedule.

**Phase 1 ATS targets:** Greenhouse, Lever  
**Phase 2:** Workday, Ashby  
**Never:** HTML scraping — only structured JSON APIs

---

## 2. Architecture

```
┌────────────────────────────────────────────┐
│           NEXT.JS APP (Vercel)             │
│                                            │
│  POST /api/internal/scrape                 │
│  (triggered by Vercel Cron every 6 hours)  │
│            │                               │
│            ▼                               │
│  Push { companyId } → Upstash Redis Queue  │
└────────────────────────────────────────────┘
                    │
                    │ Queue
                    ▼
┌────────────────────────────────────────────┐
│          SCRAPER WORKER (Railway)          │
│                                            │
│  Queue Consumer (concurrency: 3)           │
│            │                               │
│            ▼                               │
│  ATS Adapter Router                        │
│  → Greenhouse Adapter                      │
│  → Lever Adapter                           │
│            │                               │
│            ▼                               │
│  Normalizer                                │
│            │                               │
│            ▼                               │
│  Deduplicator (hash + upsert)              │
│            │                               │
│            ▼                               │
│  PostgreSQL (Neon) via Prisma              │
│            │                               │
│            ▼                               │
│  ScrapeLog update                          │
└────────────────────────────────────────────┘
```

---

## 3. Queue Design

### Queue: `scrape-jobs`

- **Provider:** Upstash Redis (BullMQ-compatible)
- **Job payload:** `{ companyId: string; triggeredBy: "cron" | "manual" }`
- **Concurrency:** 3 simultaneous company scrapes per worker instance
- **Rate limiting:** Max 1 active scrape per company at a time (Redis lock key: `scrape:lock:{companyId}`)
- **Retry policy:** 3 attempts, exponential backoff (2s → 4s → 8s)
- **Dead letter queue:** Failed jobs after 3 retries moved to `scrape-dead-letter` queue

### Cron Schedule

Vercel Cron configuration in `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/internal/scrape",
      "schedule": "0 */6 * * *"
    }
  ]
}
```
Executes every 6 hours: `00:00`, `06:00`, `12:00`, `18:00` UTC.

---

## 4. ATS Adapter Interface

All adapters implement the same interface:

```typescript
// src/adapters/base.adapter.ts

export interface RawJob {
  externalId: string;         // unique ID in the ATS system
  title: string;
  location: string | null;
  department: string | null;
  employmentType: string | null;   // raw string, normalized later
  description: string | null;
  requirements: string | null;
  applicationUrl: string;
  postedDate: Date | null;
}

export interface AtsAdapter {
  atsType: AtsType;
  fetchJobs(company: Company): Promise<RawJob[]>;
}
```

---

## 5. Greenhouse Adapter

### API Endpoint Pattern

```
GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true
```

`board_token` = `company.atsIdentifier` (e.g. `"stripe"`, `"airbnb"`)

### Response Shape (Greenhouse)

```json
{
  "jobs": [
    {
      "id": 4567890,
      "title": "Software Engineer, Backend",
      "location": { "name": "San Francisco, CA" },
      "departments": [{ "name": "Engineering" }],
      "content": "<p>We are looking for...</p>",
      "updated_at": "2026-02-10T12:00:00Z",
      "absolute_url": "https://boards.greenhouse.io/stripe/jobs/4567890"
    }
  ]
}
```

### Mapping to RawJob

```typescript
// src/adapters/greenhouse.adapter.ts
function mapGreenhouseJob(raw: GreenhouseJob): RawJob {
  return {
    externalId: String(raw.id),
    title: raw.title,
    location: raw.location?.name ?? null,
    department: raw.departments?.[0]?.name ?? null,
    employmentType: null,    // Greenhouse doesn't expose this in board API
    description: stripHtml(raw.content),
    requirements: null,      // embedded in content
    applicationUrl: raw.absolute_url,
    postedDate: raw.updated_at ? new Date(raw.updated_at) : null,
  }
}
```

---

## 6. Lever Adapter

### API Endpoint Pattern

```
GET https://api.lever.co/v0/postings/{companyId}?mode=json&limit=250
```

`companyId` = `company.atsIdentifier` (e.g. `"figma"`, `"netflix"`)

### Response Shape (Lever)

```json
[
  {
    "id": "abc123",
    "text": "Senior Product Manager",
    "categories": {
      "location": "New York, NY",
      "team": "Product",
      "commitment": "Full-time"
    },
    "description": "<p>About the role...</p>",
    "lists": [{ "text": "Requirements", "content": "<li>5+ years...</li>" }],
    "applyUrl": "https://jobs.lever.co/figma/abc123/apply",
    "createdAt": 1707494400000
  }
]
```

### Mapping to RawJob

```typescript
// src/adapters/lever.adapter.ts
function mapLeverJob(raw: LeverPosting): RawJob {
  return {
    externalId: raw.id,
    title: raw.text,
    location: raw.categories?.location ?? null,
    department: raw.categories?.team ?? null,
    employmentType: raw.categories?.commitment ?? null,
    description: stripHtml(raw.description),
    requirements: extractRequirementsFromLists(raw.lists),
    applicationUrl: raw.applyUrl,
    postedDate: raw.createdAt ? new Date(raw.createdAt) : null,
  }
}
```

---

## 7. Normalization Pipeline

### 7.1 Employment Type Normalization

```typescript
function normalizeEmploymentType(raw: string | null): EmploymentType | null {
  if (!raw) return null
  const s = raw.toLowerCase()
  if (s.includes('full')) return 'FULL_TIME'
  if (s.includes('part')) return 'PART_TIME'
  if (s.includes('contract') || s.includes('contractor')) return 'CONTRACT'
  if (s.includes('intern')) return 'INTERNSHIP'
  if (s.includes('freelance')) return 'FREELANCE'
  return null
}
```

### 7.2 Location Type Normalization

```typescript
function normalizeLocationType(location: string | null): LocationType | null {
  if (!location) return null
  const s = location.toLowerCase()
  if (s.includes('remote')) return 'REMOTE'
  if (s.includes('hybrid')) return 'HYBRID'
  return 'ONSITE'
}
```

### 7.3 Experience Level Normalization

Inferred from job title keywords:

```typescript
function normalizeExperienceLevel(title: string): ExperienceLevel | null {
  const t = title.toLowerCase()
  if (t.includes('intern') || t.includes('entry') || t.includes('junior')) return 'ENTRY'
  if (t.includes('senior') || t.includes('sr.') || t.includes('staff')) return 'SENIOR'
  if (t.includes('lead') || t.includes('principal')) return 'LEAD'
  if (t.includes('director') || t.includes('vp') || t.includes('head of')) return 'EXECUTIVE'
  return 'MID'
}
```

### 7.4 HTML Stripping

```typescript
function stripHtml(html: string | null): string | null {
  if (!html) return null
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}
```

---

## 8. Deduplication

### Hash Formula

```typescript
import { createHash } from 'crypto'

function generateJobHash(title: string, companyId: string, location: string | null): string {
  const raw = `${title.toLowerCase().trim()}::${companyId}::${(location ?? '').toLowerCase().trim()}`
  return createHash('sha256').update(raw).digest('hex')
}
```

### Upsert Logic (Prisma)

```typescript
await prisma.job.upsert({
  where: { hash },
  create: {
    companyId,
    externalId: job.externalId,
    title: job.title,
    location: job.location,
    locationType: job.locationType,
    employmentType: job.employmentType,
    experienceLevel: job.experienceLevel,
    department: job.department,
    description: job.description,
    requirements: job.requirements,
    applicationUrl: job.applicationUrl,
    postedDate: job.postedDate,
    hash,
    isActive: true,
  },
  update: {
    title: job.title,
    location: job.location,
    description: job.description,
    applicationUrl: job.applicationUrl,
    postedDate: job.postedDate,
    isActive: true,
    updatedAt: new Date(),
  }
})
```

### Mark Inactive

After upsert run completes, jobs present in DB but **not** in this scrape's `externalId` set are marked inactive:

```typescript
await prisma.job.updateMany({
  where: {
    companyId,
    externalId: { notIn: fetchedExternalIds },
    isActive: true,
  },
  data: { isActive: false }
})
```

---

## 9. Worker Flow (Complete)

```typescript
// worker.ts
async function processCompany(job: { companyId: string; triggeredBy: string }) {
  const { companyId } = job

  // 1. Acquire Redis lock (prevent concurrent scrape for same company)
  const lockKey = `scrape:lock:${companyId}`
  const locked = await redis.set(lockKey, '1', { nx: true, ex: 600 })
  if (!locked) {
    logger.warn(`Scrape already running for ${companyId}, skipping`)
    return
  }

  // 2. Create scrape log entry
  const log = await prisma.scrapeLog.create({
    data: { companyId, triggeredBy: job.triggeredBy, status: 'RUNNING' }
  })

  try {
    // 3. Fetch company config
    const company = await prisma.company.findUniqueOrThrow({ where: { id: companyId } })

    // 4. Route to ATS adapter
    const adapter = getAdapter(company.atsType)
    const rawJobs = await adapter.fetchJobs(company)       // retry handled in adapter

    // 5. Normalize each job
    const normalizedJobs = rawJobs.map(raw => normalizeJob(raw, companyId))

    // 6. Upsert batch
    const { inserted, updated } = await upsertJobs(normalizedJobs, companyId)

    // 7. Mark inactive
    const deactivated = await markInactiveJobs(companyId, rawJobs.map(j => j.externalId))

    // 8. Update log
    await prisma.scrapeLog.update({
      where: { id: log.id },
      data: {
        status: 'SUCCESS',
        jobsFetched: rawJobs.length,
        jobsInserted: inserted,
        jobsUpdated: updated,
        jobsDeactivated: deactivated,
        completedAt: new Date(),
      }
    })
  } catch (err) {
    await prisma.scrapeLog.update({
      where: { id: log.id },
      data: { status: 'FAILED', errorMessage: String(err), completedAt: new Date() }
    })
    throw err  // re-throw for BullMQ retry
  } finally {
    await redis.del(lockKey)
  }
}
```

---

## 10. Error Handling

| Error Type | Strategy |
|-----------|----------|
| ATS API 5xx | Retry 3x with exponential backoff; mark log FAILED |
| ATS API 404 | Log warning "Company not found in ATS", skip |
| ATS API 429 | Wait 60s, retry once; if still 429, skip this run |
| Network timeout | 30s timeout per request; retry 2x |
| DB write error | Retry 2x per batch; if persistent, log PARTIAL, continue other jobs |
| Prisma constraint violation | Skip individual job, log warning with externalId |
| Worker crash | Railway auto-restart; Bull queue persists unfinished jobs |

---

## 11. Operational Controls

### Manual Scrape Trigger (Admin)

Admin visits `/admin/scrape` → selects company → clicks "Run Now":
```
POST /api/internal/scrape
Body: { companyId: "cmp_xxx" }
Headers: x-internal-secret: INTERNAL_SECRET
```

### Scrape Logs View

Admin can view last 30 scrape runs per company at `/admin/scrape`.

### Company Activation / Deactivation

Setting `company.isActive = false` removes it from the cron queue. Worker skips inactive companies.

---

## 12. Performance Targets

| Metric | Target |
|--------|--------|
| Time per company scrape | < 2 minutes |
| Jobs per second (upsert) | 100+ via batch upsert |
| Queue wait time (10 companies) | < 10 minutes total |
| Failure rate | < 5% per cron run |
| Deduplication accuracy | 100% (hash constraint) |

---

## 13. Future: Workday Adapter (Phase 2)

Workday does not have a consistent public board API. Approach:
1. Use Workday's `jobs-search` endpoint (where available)
2. For companies using custom Workday domains: use their `site-config` and `requisitions` endpoints
3. If no API: flag as `CUSTOM` ATS type, require admin to provide a structured feed URL

HTML scraping avoided in all phases.
