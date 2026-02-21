# Job Scraper System Documentation

## Overview

NeatBoard uses a structured job aggregation system that fetches jobs directly from company ATS (Applicant Tracking System) APIs. Instead of scraping HTML pages, we consume official JSON APIs provided by Greenhouse and Lever, ensuring reliable and accurate job data.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SCRAPER ARCHITECTURE                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│   │   Trigger    │────▶│   Adapter    │────▶│  Normalizer  │               │
│   │  (API/Cron)  │     │ (Greenhouse/ │     │   (utils)    │               │
│   │              │     │    Lever)    │     │              │               │
│   └──────────────┘     └──────────────┘     └──────────────┘               │
│          │                    │                    │                        │
│          │                    │                    │                        │
│          ▼                    ▼                    ▼                        │
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│   │   Company    │     │   RawJob     │     │  Normalized  │               │
│   │   (DB)       │     │   Data       │     │     Job      │               │
│   └──────────────┘     └──────────────┘     └──────────────┘               │
│                                                    │                        │
│                                                    ▼                        │
│                                            ┌──────────────┐               │
│                                            │  Upsert to   │               │
│                                            │   Database   │               │
│                                            └──────────────┘               │
│                                                    │                        │
│                                                    ▼                        │
│                                            ┌──────────────┐               │
│                                            │  ScrapeLog   │               │
│                                            │   Created    │               │
│                                            └──────────────┘               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### 1. Trigger

Scraping can be triggered by:

- **API Endpoint**: `POST /api/internal/scrape` (requires `x-internal-secret` header)
- **Manual**: Running `scraper-worker` directly with `npm run scrape`
- **Cron**: Scheduled job (configured externally, calls the API endpoint)

### 2. Company Selection

The scraper queries all active companies from the database:

```sql
SELECT * FROM companies WHERE is_active = true
```

Each company record contains:

- `atsType`: GREENHOUSE or LEVER
- `atsIdentifier`: The board token or company slug used by the ATS

### 3. Adapter Selection

Based on `atsType`, the appropriate adapter is selected:

| atsType    | Adapter Class     | API Used                 |
| ---------- | ----------------- | ------------------------ |
| GREENHOUSE | GreenhouseAdapter | boards-api.greenhouse.io |
| LEVER      | LeverAdapter      | api.lever.co             |

### 4. Job Fetching

Each adapter fetches jobs from its respective API and normalizes them into a common `RawJob` format.

### 5. Deduplication

Jobs are deduplicated using a SHA-256 hash:

```typescript
hash = SHA256(
  title.toLowerCase() + ":" + companyId + ":" + location.toLowerCase(),
);
```

This ensures the same job at the same location isn't duplicated.

### 6. Database Upsert

Jobs are inserted or updated using Prisma's `upsert`:

- If hash exists: Update job data, set `isActive = true`
- If hash new: Insert new job record

### 7. Inactive Job Marking

Jobs that were previously scraped but are no longer in the API response are marked inactive:

```sql
UPDATE jobs
SET is_active = false
WHERE company_id = ?
  AND external_id NOT IN (active_job_ids)
  AND is_active = true
```

### 8. Logging

Every scrape operation is logged in `scrape_logs` table with:

- Company ID
- Trigger source (cron/api/manual)
- Status (RUNNING/SUCCESS/PARTIAL/FAILED)
- Jobs fetched, inserted, updated, deactivated
- Error messages (if any)

---

## Supported ATS Platforms

### Greenhouse

**API Endpoint:**

```
GET https://boards-api.greenhouse.io/v1/boards/{boardToken}/jobs?content=true
```

**How to find board token:**

1. Go to company's careers page (e.g., `https://boards.greenhouse.io/stripe`)
2. The token is the path after `/boards/` or embedded in the URL
3. Common patterns: `boards.greenhouse.io/{token}` or jobs URL contains `gh_jid`

**API Response Structure:**

```json
{
  "jobs": [
    {
      "id": 123456,
      "title": "Senior Software Engineer",
      "location": { "name": "Remote - US" },
      "content": "<p>Job description HTML...</p>",
      "departments": [{ "name": "Engineering" }],
      "updated_at": "2024-01-15T10:00:00Z",
      "absolute_url": "https://boards.greenhouse.io/stripe/jobs/123456"
    }
  ]
}
```

**Data Extraction:**

| Job Field      | Greenhouse Field          |
| -------------- | ------------------------- |
| externalId     | `id`                      |
| title          | `title`                   |
| location       | `location.name` (cleaned) |
| description    | `content` (HTML cleaned)  |
| department     | `departments[0].name`     |
| applicationUrl | `absolute_url`            |
| postedDate     | `updated_at`              |

**Companies using Greenhouse:**

- Stripe
- Airbnb
- Notion
- Figma
- Linear
- Vercel

---

### Lever

**API Endpoint:**

```
GET https://api.lever.co/v0/postings/{companySlug}?mode=json
```

**How to find company slug:**

1. Go to company's careers page (e.g., `https://jobs.lever.co/linear`)
2. The slug is the path after `/lever.co/`
3. URL pattern: `jobs.lever.co/{slug}`

**API Response Structure:**

```json
{
  "posts": [
    {
      "id": "abc123-def456",
      "text": "Senior Software Engineer",
      "categories": {
        "location": "Remote - US",
        "department": "Engineering",
        "commitment": "Full-time",
        "level": "Senior"
      },
      "description": "<p>Job description...</p>",
      "descriptionPlain": "Plain text description...",
      "createdAt": 1705312800000,
      "hostedUrl": "https://jobs.lever.co/linear/abc123-def456"
    }
  ]
}
```

**Data Extraction:**

| Job Field       | Lever Field                                  |
| --------------- | -------------------------------------------- |
| externalId      | `id`                                         |
| title           | `text`                                       |
| location        | `categories.location`                        |
| description     | `descriptionPlain` or `description`          |
| department      | `categories.department` or `categories.team` |
| employmentType  | `categories.commitment` (mapped)             |
| experienceLevel | `categories.level` (mapped)                  |
| applicationUrl  | `hostedUrl`                                  |
| postedDate      | `createdAt` (timestamp)                      |

**Companies using Lever:**

- Linear
- Cruise
- Plaid
- Scale AI
- Quora

---

## Data Normalization

### Location Type Detection

Automatically detects if a job is Remote, Hybrid, or On-site based on location text:

```typescript
// Remote keywords
["remote", "work from home", "wfh", "anywhere", "distributed", "virtual"][
  // Hybrid keywords
  ("hybrid", "partially remote", "flexible location")
][
  // On-site keywords
  ("on-site", "onsite", "in-office", "in office", "on site")
];
```

### Employment Type Detection

Parsed from job title and description:

```typescript
INTERNSHIP  → "intern", "internship", "co-op", "coop"
CONTRACT    → "contract", "contractor", "consultant"
PART_TIME   → "part-time", "part time", "parttime"
FREELANCE   → "freelance", "freelancer"
FULL_TIME   → default
```

Lever also provides `categories.commitment` which is used as a fallback.

### Experience Level Detection

Parsed from job title:

```typescript
EXECUTIVE → "director", "vp", "vice president", "head of", "chief", "cto", "ceo"
LEAD      → "lead", "principal", "staff", "senior manager"
SENIOR    → "senior", "sr.", "sr ", "ii", "iii"
MID       → "mid", "intermediate"
ENTRY     → "junior", "jr.", "entry", "associate", "grad", "new grad"
```

Lever also provides `categories.level` which is mapped to our levels.

### Location Normalization

Cleans location strings:

- Removes "Remote - " prefix
- Removes " - Remote" suffix
- Normalizes whitespace
- Returns `null` if location is just "Remote"

### HTML Cleaning

Processes job descriptions:

- Decodes HTML entities (`&lt;`, `&gt;`, `&amp;`, `&nbsp;`, etc.)
- Strips HTML tags while preserving content
- Normalizes whitespace

---

## Database Schema

### Company Model

```prisma
model Company {
  id            String      @id @default(cuid())
  name          String
  slug          String      @unique
  careerPageUrl String?
  logoUrl       String?
  industry      String?
  tier          CompanyTier @default(STANDARD)
  atsType       AtsType
  atsIdentifier String?     // Board token or company slug
  isActive      Boolean     @default(true)
}
```

### Job Model

```prisma
model Job {
  id              String   @id @default(cuid())
  companyId       String
  externalId      String   // ID from ATS
  title           String
  location        String?
  locationType    LocationType?
  employmentType  EmploymentType?
  experienceLevel ExperienceLevel?
  department      String?
  description     String?  @db.Text
  requirements    String?  @db.Text
  applicationUrl  String
  postedDate      DateTime?
  scrapedAt       DateTime @default(now())
  hash            String   @unique  // Deduplication hash
  isActive        Boolean  @default(true)
}
```

### ScrapeLog Model

```prisma
model ScrapeLog {
  id              String      @id @default(cuid())
  companyId       String
  triggeredBy     String      @default("cron")
  status          ScrapeStatus @default(RUNNING)
  jobsFetched     Int?
  jobsInserted    Int?
  jobsUpdated     Int?
  jobsDeactivated Int?
  errorMessage    String?     @db.Text
  startedAt       DateTime    @default(now())
  completedAt     DateTime?
}
```

---

## Code Structure

```
neatboard/
├── src/
│   ├── modules/
│   │   └── scraper/
│   │       └── scraper.service.ts    # Main app scraper (used by API)
│   └── app/
│       └── api/
│           └── internal/
│               └── scrape/
│                   └── route.ts      # API trigger endpoint
│
└── scraper-worker/                   # Standalone scraper (alternative)
    └── src/
        ├── scraper.ts                # Main scraper logic
        ├── run-once.ts               # CLI entry point
        ├── types.ts                  # TypeScript types
        ├── db.ts                     # Database connection
        ├── adapters/
        │   ├── index.ts              # Adapter exports
        │   ├── greenhouse.ts         # Greenhouse adapter
        │   └── lever.ts              # Lever adapter
        └── utils/
            └── normalize.ts          # Normalization utilities
```

---

## Usage

### Via API

```bash
curl -X POST https://your-domain.com/api/internal/scrape \
  -H "Content-Type: application/json" \
  -H "x-internal-secret: YOUR_SECRET" \
  -d '{"triggeredBy": "manual"}'
```

### Via CLI (scraper-worker)

```bash
cd scraper-worker
npm run scrape
```

---

## Adding a New Company

### Step 1: Identify ATS and Identifier

1. Go to company's careers page
2. Check URL pattern:
   - `boards.greenhouse.io/{token}` → Greenhouse, token = `{token}`
   - `jobs.lever.co/{slug}` → Lever, slug = `{slug}`

### Step 2: Add to Database

```sql
INSERT INTO companies (id, name, slug, ats_type, ats_identifier, is_active)
VALUES (
  gen_random_uuid(),
  'Company Name',
  'company-name',
  'GREENHOUSE',  -- or 'LEVER'
  'board-token', -- or company slug
  true
);
```

Or via Prisma Studio:

```bash
npx prisma studio
```

### Step 3: Verify

Run scraper and check logs:

```bash
# API
curl -X POST http://localhost:3000/api/internal/scrape \
  -H "x-internal-secret: dev-secret"

# Check logs
SELECT * FROM scrape_logs ORDER BY started_at DESC LIMIT 10;
```

---

## Error Handling

### Status Codes

| Status  | Meaning                         |
| ------- | ------------------------------- |
| RUNNING | Scrape in progress              |
| SUCCESS | All jobs fetched successfully   |
| PARTIAL | Some jobs fetched, some errors  |
| FAILED  | No jobs fetched, critical error |

### Common Errors

1. **Invalid board token/slug**: 404 from ATS API
2. **Rate limiting**: 429 from ATS API
3. **Network timeout**: Request timeout (30s default)
4. **Invalid JSON**: Malformed API response

All errors are logged in `scrape_logs.error_message`.

---

## Performance Considerations

- **Timeout**: 30 seconds per company (configurable via `SCRAPE_TIMEOUT_MS`)
- **Rate limiting**: ATS APIs have rate limits; scraper runs sequentially
- **Database**: Uses upsert for efficiency; indexed on `hash` for fast lookups
- **Full-text search**: Jobs have `search_vector` column for FTS queries

---

## Future Improvements

1. **Add more ATS platforms**: Workday, Taleo, Ashby
2. **Parallel scraping**: Process companies concurrently with rate limiting
3. **Delta updates**: Only fetch jobs changed since last scrape
4. **Retry logic**: Automatic retry for failed companies
5. **Webhooks**: Support ATS webhooks for real-time updates
