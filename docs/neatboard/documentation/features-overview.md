# NeatBoard Features Overview

> Complete technical documentation of all NeatBoard features, architecture, and system design.

**Version:** 1.0  
**Last Updated:** February 21, 2026  
**Status:** Phase 3 (70% Complete)

---

## Table of Contents

1. [Platform Overview](#platform-overview)
2. [Feature Specifications](#feature-specifications)
3. [Technical Architecture](#technical-architecture)
4. [Database Schema](#database-schema)
5. [API Reference](#api-reference)
6. [Integration Points](#integration-points)

---

## Platform Overview

### What is NeatBoard?

NeatBoard is a curated job discovery and application tracking platform integrated with EasyResume. It aggregates jobs directly from company ATS (Applicant Tracking System) APIs, providing users with reliable, deduplicated job listings and powerful tools to track their applications through the hiring process.

### Core Value Proposition

| Value                    | Description                                             |
| ------------------------ | ------------------------------------------------------- |
| **Reliable Data**        | Jobs fetched from structured ATS APIs, not scraped HTML |
| **Quality over Volume**  | Curated companies, deduplicated listings                |
| **Application Tracking** | Kanban-style pipeline for managing applications         |
| **Referral Marketplace** | Connect with verified referrers at target companies     |
| **Domain Restriction**   | Access limited to verified email domains                |

### Target Users

- **Primary**: Early career professionals in tech and product roles
- **Secondary**: Mid-level professionals actively job hunting
- **Tertiary**: Referrers at partner companies

### Integration with EasyResume

NeatBoard shares authentication and user sessions with EasyResume. Users can switch between products via the navigation header:

- **Shared Auth**: Same Google OAuth login across both products
- **Welcome Page**: Post-login product selection
- **Deep Linking**: Resume Builder ↔ Job Board integration (planned)

---

## Feature Specifications

### 1. Job Scraper System

#### Overview

The scraper system fetches jobs from company ATS APIs and stores them in the database. It runs automatically every 6 hours via cron, or can be triggered manually.

#### Supported ATS Platforms

| Platform       | API Endpoint                                                        | Data Format |
| -------------- | ------------------------------------------------------------------- | ----------- |
| **Greenhouse** | `boards-api.greenhouse.io/v1/boards/{boardToken}/jobs?content=true` | JSON        |
| **Lever**      | `api.lever.co/v0/postings/{companySlug}?mode=json`                  | JSON        |

#### Data Flow

```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐    ┌─────────────┐
│   Trigger   │───▶│   Adapter    │───▶│  Normalizer  │───▶│  Database   │
│ (API/Cron)  │    │ (ATS-specific)│    │  (Clean &    │    │  (Prisma)   │
└─────────────┘    └──────────────┘    │  Transform)  │    └─────────────┘
                                         └──────────────┘
                                               │
                                               ▼
                                         ┌─────────────┐
                                         │ ScrapeLog   │
                                         │ (Logging)   │
                                         └─────────────┘
```

#### Scraper Components

**Location Type Detection**

The system automatically classifies jobs as Remote, Hybrid, or On-site based on location text:

```typescript
const remoteKeywords = [
  "remote",
  "work from home",
  "wfh",
  "anywhere",
  "distributed",
  "virtual",
];

const hybridKeywords = ["hybrid", "partially remote", "flexible location"];

const onsiteKeywords = ["on-site", "onsite", "in-office", "on site"];
```

**Employment Type Detection**

Jobs are classified by employment type:

| Type       | Detection Keywords                      |
| ---------- | --------------------------------------- |
| FULL_TIME  | Default (no keyword match)              |
| PART_TIME  | "part-time", "part time", "parttime"    |
| CONTRACT   | "contract", "contractor", "consultant"  |
| INTERNSHIP | "intern", "internship", "co-op", "coop" |
| FREELANCE  | "freelance", "freelancer"               |

**Experience Level Detection**

Parsed from job title:

| Level     | Detection Keywords                                                        |
| --------- | ------------------------------------------------------------------------- |
| ENTRY     | "junior", "jr.", "entry", "associate", "grad", "new grad", "early career" |
| MID       | "mid", "intermediate"                                                     |
| SENIOR    | "senior", "sr.", "sr ", "ii", "iii"                                       |
| LEAD      | "lead", "principal", "staff", "senior manager"                            |
| EXECUTIVE | "director", "vp", "vice president", "head of", "chief"                    |

**Deduplication**

Jobs are deduplicated using a SHA-256 hash:

```typescript
function generateJobHash(
  title: string,
  companyId: string,
  location: string | null,
): string {
  const normalizedTitle = title.toLowerCase().trim();
  const normalizedLocation = (location || "unknown").toLowerCase().trim();
  const input = `${normalizedTitle}:${companyId}:${normalizedLocation}`;
  return crypto.createHash("sha256").update(input).digest("hex");
}
```

**Inactive Job Handling**

After each scrape, jobs not in the API response are marked inactive:

```typescript
await prisma.job.updateMany({
  where: {
    companyId,
    externalId: { notIn: activeExternalIds },
    isActive: true,
  },
  data: { isActive: false },
});
```

#### Adding New Companies

To add a new company to the scraper:

1. Identify the ATS type (Greenhouse or Lever)
2. Find the company slug or board token:
   - Greenhouse: URL pattern `boards.greenhouse.io/{token}`
   - Lever: URL pattern `jobs.lever.co/{slug}`
3. Add to database:
   ```sql
   INSERT INTO companies (name, slug, ats_type, ats_identifier, is_active)
   VALUES ('Company Name', 'company-name', 'LEVER', 'company-slug', true);
   ```

---

### 2. Job Discovery System

#### Job Listing Page

**Route**: `/board/jobs`

**Features**:

- Paginated list of active jobs
- Full-text search
- Multiple filters
- Sort by posted date

**URL Parameters**:

| Parameter         | Type   | Description                                           |
| ----------------- | ------ | ----------------------------------------------------- |
| `q`               | string | Search query                                          |
| `locationType`    | string | REMOTE, HYBRID, ONSITE                                |
| `employmentType`  | string | FULL_TIME, PART_TIME, CONTRACT, INTERNSHIP, FREELANCE |
| `experienceLevel` | string | ENTRY, MID, SENIOR, LEAD, EXECUTIVE                   |
| `companyId`       | string | Filter by company                                     |
| `postedAfter`     | string | ISO date string                                       |
| `page`            | number | Page number (default: 1)                              |
| `limit`           | number | Results per page (default: 20)                        |

**Job Card Display**:

```tsx
// Job card shows:
<Card>
  <Title>Senior Software Engineer</Title>
  <Company>Stripe</Company>
  <Location>Remote</Location>
  <EmploymentType>Full-time</EmploymentType>
  <ExperienceLevel>Senior</ExperienceLevel>
  <PostedDate>Jan 15</PostedDate>
  <Actions>
    <BookmarkIcon /> // Save job
    <TrackIcon /> // Add to tracker
  </Actions>
</Card>
```

#### Full-Text Search

The system uses PostgreSQL's full-text search with a `tsvector` column:

```sql
-- FTS index on jobs table
ALTER TABLE jobs ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || COALESCE(description, ''))) STORED;

CREATE INDEX idx_jobs_search ON jobs USING GIN(search_vector);
```

**Search Query Processing**:

```typescript
// Multi-word search with AND logic
const searchQuery = q.split(" ").join(" & ");
const jobs = await prisma.$queryRaw`
  SELECT j.*, c.name as company_name
  FROM jobs j
  JOIN companies c ON j.company_id = c.id
  WHERE j.is_active = true
    AND j.search_vector @@ to_tsquery('english', ${searchQuery})
  ORDER BY j.posted_date DESC
  LIMIT ${limit} OFFSET ${offset}
`;
```

#### Job Detail Page

**Route**: `/board/jobs/[jobId]`

**Features**:

- Full job description (HTML rendered)
- Company information
- Location and employment details
- External apply link
- Save job button
- Add to tracker button

**Job Detail Data**:

```typescript
interface JobDetail {
  id: string;
  title: string;
  location: string | null;
  locationType: "REMOTE" | "HYBRID" | "ONSITE" | null;
  employmentType: EmploymentType | null;
  experienceLevel: ExperienceLevel | null;
  department: string | null;
  description: string | null; // HTML content
  requirements: string | null;
  applicationUrl: string;
  postedDate: Date | null;
  isSaved: boolean;
  isTracked: boolean;
  company: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    industry: string | null;
  };
}
```

#### Job Filters

**Filter Types**:

| Filter           | Field             | Match Type                |
| ---------------- | ----------------- | ------------------------- |
| Location         | `location`        | Case-insensitive contains |
| Location Type    | `locationType`    | Exact match               |
| Employment Type  | `employmentType`  | Exact match               |
| Experience Level | `experienceLevel` | Exact match               |
| Company          | `companyId`       | Exact match               |
| Posted After     | `postedDate`      | Greater than or equal     |

**Filter Component**:

```tsx
<JobFilters>
  <SearchInput placeholder="Search jobs..." />
  <Select name="locationType" options={["Remote", "Hybrid", "On-site"]} />
  <Select
    name="employmentType"
    options={["Full-time", "Part-time", "Contract", "Internship"]}
  />
  <Select
    name="experienceLevel"
    options={["Entry", "Mid", "Senior", "Lead", "Executive"]}
  />
  <Select name="companyId" options={companies.map((c) => c.name)} />
  <DatePicker name="postedAfter" />
  <Button>Apply Filters</Button>
  <Button variant="ghost">Clear</Button>
</JobFilters>
```

---

### 3. Application Tracker System

#### Overview

The Application Tracker provides a Kanban-style interface for managing job applications through the hiring pipeline.

#### Pipeline Stages

| Stage        | Description                   | Color  |
| ------------ | ----------------------------- | ------ |
| APPLIED      | Initial application submitted | Blue   |
| PHONE_SCREEN | Phone screening scheduled     | Yellow |
| INTERVIEW    | Interview process ongoing     | Purple |
| OFFER        | Received job offer            | Green  |
| REJECTED     | Application declined          | Red    |
| WITHDRAWN    | Candidate withdrew            | Gray   |

#### Kanban Board

**Route**: `/board/tracker`

**Features**:

- Drag-and-drop between stages
- Stage counts in headers
- Click to view details
- Add new applications

**Stage Column Structure**:

```tsx
<StageColumn stage="APPLIED" count={5}>
  <ApplicationCard jobTitle="Software Engineer" company="Stripe" />
  <ApplicationCard jobTitle="Product Manager" company="Notion" />
  {/* ... more cards */}
</StageColumn>
```

#### Application Card

```tsx
<ApplicationCard>
  <Title>{job.title}</Title>
  <Company>{company.name}</Company>
  <AppliedDate>Jan 15</AppliedDate>
  {followUpDate && <FollowUpBadge>Follow up Feb 1</FollowUpBadge>}
</ApplicationCard>
```

#### Application Detail Panel

**Features**:

- Full application information
- Stage selector dropdown
- Notes with autosave (2 second debounce)
- Follow-up date picker
- Stage history timeline
- Delete application

**Notes Autosave**:

```typescript
const debouncedSave = useCallback(
  debounce((value: string) => {
    onUpdate(applicationId, { notes: value });
  }, 2000),
  [applicationId],
);
```

#### Stage History

Every stage change is logged:

```prisma
model ApplicationStageHistory {
  id            String           @id @default(cuid())
  applicationId String
  fromStage     ApplicationStage?
  toStage       ApplicationStage
  changedAt     DateTime         @default(now())
  note          String?
}
```

**History Display**:

```
Jan 15, 2026 10:30 AM
  New → Applied

Jan 18, 2026 2:15 PM
  Applied → Phone Screen

Jan 22, 2026 9:00 AM
  Phone Screen → Interview
```

#### Adding Applications

**From Job Listing**:

1. Click "Track" button on job card or detail page
2. Application created with:
   - Job reference linked
   - Stage: APPLIED
   - Applied Date: Today

**Manual Entry**:

1. Click "Add Application" button
2. Fill form:
   - Job Title (required)
   - Company (required)
   - Job Posting URL (optional)
   - Applied Date (default: today)
   - Notes (optional)
3. Submit

---

### 4. Referral Marketplace System

#### Referrer Registration

**Route**: `/board/referrer`

**Profile Fields**:

| Field         | Type     | Required | Description                       |
| ------------- | -------- | -------- | --------------------------------- |
| companyId     | string   | Yes      | Company where referrer works      |
| jobTitle      | string   | Yes      | Current job title                 |
| department    | string   | No       | Team/department                   |
| linkedinUrl   | string   | No       | LinkedIn profile for verification |
| targetSkills  | string[] | Yes      | Skills they can refer for         |
| minExperience | number   | Yes      | Min years experience              |
| maxExperience | number   | Yes      | Max years experience              |
| monthlyLimit  | number   | Yes      | Max referrals per month           |
| notes         | string   | No       | Additional criteria               |

#### Verification Flow

```
User Submits Profile
       │
       ▼
┌──────────────┐
│   PENDING    │◀──── Initial status
└──────────────┘
       │
       ▼
  Admin Reviews
       │
       ├────▶ Approve ──▶ VERIFIED
       │
       └──── Reject ───▶ REJECTED
```

**Verification Actions**:

- **Approve**: Sets status to VERIFIED, enables profile
- **Reject**: Sets status to REJECTED, optionally adds note

#### Referrer Directory

**Route**: `/board/referrals`

**Display** (Anonymized):

```tsx
<ReferrerCard>
  <Company>Stripe</Company>
  <Title>Senior Engineer</Title> // Title only, no name
  <Skills>
    <SkillBadge>React</SkillBadge>
    <SkillBadge>TypeScript</SkillBadge>
  </Skills>
  <Experience>3-7 years</Experience>
  <AvailableSlots>3</AvailableSlots>
</ReferrerCard>
```

**Filters**:

| Filter  | Options                          |
| ------- | -------------------------------- |
| Company | All active companies             |
| Skill   | All unique skills from referrers |

#### Slot Availability

```typescript
availableSlots = monthlyLimit - referralsThisMonth;
```

- If `availableSlots > 0`: Show "X slots available" badge
- If `availableSlots = 0`: Show "Full" badge, disable request button

#### Referral Request

**Flow**:

1. Candidate clicks "Request Referral"
2. System checks:
   - Referrer is active and verified
   - Candidate has no pending request with this referrer
   - Referrer has available slots
3. Creates ReferralRequest with status PENDING
4. Referrer can accept/decline (future feature)

---

## Technical Architecture

### Tech Stack

| Layer     | Technology        | Version |
| --------- | ----------------- | ------- |
| Framework | Next.js           | 16.x    |
| Runtime   | Node.js           | 20.x    |
| Database  | PostgreSQL (Neon) | 15.x    |
| ORM       | Prisma            | 6.x     |
| Auth      | Better Auth       | Latest  |
| Styling   | Tailwind CSS      | 3.x     |
| Icons     | Lucide React      | Latest  |
| Language  | TypeScript        | 5.x     |
| Hosting   | Vercel            | -       |

### Design System: Swiss Knife

| Element        | Value                   | CSS Variable    |
| -------------- | ----------------------- | --------------- |
| Background     | Cream (#fdfbf7)         | --bg-paper      |
| Primary Text   | Ink (#0a0a0a)           | --text-ink      |
| Secondary Text | Graphite (#4a4a4a)      | --text-graphite |
| Accent         | Signal Orange (#ff6b35) | --text-signal   |
| Border         | Ash (#e5e0d8)           | --border-ash    |
| Heading Font   | Space Grotesk           | font-display    |
| Body Font      | IBM Plex Mono           | font-mono       |

### Project Structure

```
neatboard/
├── src/
│   ├── app/
│   │   ├── (board)/              # NeatBoard pages
│   │   │   ├── layout.tsx       # Board shell
│   │   │   └── board/
│   │   │       ├── jobs/        # Job listing & detail
│   │   │       ├── saved/       # Saved jobs
│   │   │       ├── tracker/     # Application tracker
│   │   │       ├── referrals/    # Referrer directory
│   │   │       └── referrer/    # Referrer registration
│   │   ├── (admin)/             # Admin pages
│   │   │   ├── layout.tsx       # Admin shell
│   │   │   └── admin/
│   │   │       └── referrers/   # Verification queue
│   │   └── api/                 # API routes
│   │       ├── board/           # User-facing APIs
│   │       ├── admin/           # Admin APIs
│   │       └── internal/        # Internal APIs
│   ├── components/
│   │   ├── board/              # NeatBoard components
│   │   │   ├── jobs/
│   │   │   ├── tracker/
│   │   │   └── referrer/
│   │   └── dashboard/           # Shared components
│   ├── modules/                 # Business logic
│   │   ├── job/
│   │   ├── application/
│   │   ├── referrer/
│   │   ├── company/
│   │   ├── domain/
│   │   └── scraper/
│   └── actions/                 # Server Actions
├── prisma/
│   └── schema.prisma            # Database schema
├── scraper-worker/              # Standalone scraper
└── docs/
    └── neatboard/
        └── documentation/
```

---

## Database Schema

### Core Tables

#### Users

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?

  // NeatBoard extensions
  domain                String?
  neatboardRole         NeatboardRole     @default(CANDIDATE)
  subscriptionStatus    SubscriptionStatus @default(FREE)

  // Relations
  savedJobs       SavedJob[]
  applications    Application[]
  referrerProfile ReferrerProfile?
}
```

#### Companies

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
  atsIdentifier String?
  isActive      Boolean    @default(true)

  jobs          Job[]
  referrerProfiles ReferrerProfile[]
}
```

#### Jobs

```prisma
model Job {
  id              String   @id @default(cuid())
  companyId       String
  externalId      String
  title           String
  location        String?
  locationType    LocationType?
  employmentType EmploymentType?
  experienceLevel ExperienceLevel?
  department      String?
  description     String?  @db.Text
  requirements    String?  @db.Text
  applicationUrl  String
  postedDate      DateTime?
  scrapedAt       DateTime @default(now())
  hash            String   @unique
  isActive        Boolean  @default(true)

  company         Company  @relation(fields: [companyId], references: [id])
  savedBy         SavedJob[]
  applications    Application[]
}
```

#### Applications

```prisma
model Application {
  id              String            @id @default(cuid())
  userId          String
  jobId           String?
  resumeVersionId String?

  // Manual application (for external jobs)
  manualTitle     String?
  manualCompany   String?
  manualUrl       String?

  stage           ApplicationStage  @default(APPLIED)
  appliedDate     DateTime          @default(now())
  notes           String?           @db.Text
  followUpDate    DateTime?

  job             Job?              @relation(fields: [jobId], references: [id])
  stageHistory    ApplicationStageHistory[]
}
```

#### Referrer Profiles

```prisma
model ReferrerProfile {
  id                  String               @id @default(cuid())
  userId              String               @unique
  companyId           String
  jobTitle            String
  department          String?
  linkedinUrl         String?
  verificationStatus  VerificationStatus   @default(PENDING)
  isActive            Boolean              @default(false)

  targetSkills        String[]
  minExperience       Int                  @default(0)
  maxExperience       Int                  @default(50)
  monthlyLimit        Int                  @default(5)
  referralsThisMonth  Int                  @default(0)

  company             Company              @relation(fields: [companyId], references: [id])
  user                User                 @relation(fields: [userId], references: [id])
}
```

#### Scrape Logs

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

  company         Company     @relation(fields: [companyId], references: [id])
}
```

### Enums

```prisma
enum AtsType {
  GREENHOUSE
  LEVER
  WORKDAY
  TALEO
  ASHBY
  CUSTOM
}

enum LocationType {
  REMOTE
  HYBRID
  ONSITE
}

enum EmploymentType {
  FULL_TIME
  PART_TIME
  CONTRACT
  INTERNSHIP
  FREELANCE
}

enum ExperienceLevel {
  ENTRY
  MID
  SENIOR
  LEAD
  EXECUTIVE
}

enum ApplicationStage {
  APPLIED
  PHONE_SCREEN
  INTERVIEW
  OFFER
  REJECTED
  WITHDRAWN
}

enum VerificationStatus {
  PENDING
  VERIFIED
  REJECTED
}

enum NeatboardRole {
  CANDIDATE
  REFERRER
  BOTH
  ADMIN
}

enum SubscriptionStatus {
  FREE
  PREMIUM
}

enum ScrapeStatus {
  RUNNING
  SUCCESS
  PARTIAL
  FAILED
}
```

---

## API Reference

### Job Endpoints

| Method | Route                          | Description                       |
| ------ | ------------------------------ | --------------------------------- |
| GET    | `/api/board/jobs`              | List jobs with search and filters |
| GET    | `/api/board/jobs/[jobId]`      | Get job detail                    |
| POST   | `/api/board/jobs/[jobId]/save` | Save a job                        |
| DELETE | `/api/board/jobs/[jobId]/save` | Unsave a job                      |
| GET    | `/api/board/saved`             | List saved jobs                   |

### Application Endpoints

| Method | Route                                     | Description              |
| ------ | ----------------------------------------- | ------------------------ |
| GET    | `/api/board/applications`                 | List user's applications |
| POST   | `/api/board/applications`                 | Create application       |
| PATCH  | `/api/board/applications/[appId]`         | Update application       |
| DELETE | `/api/board/applications/[appId]`         | Delete application       |
| GET    | `/api/board/applications/[appId]/history` | Get stage history        |

### Referrer Endpoints

| Method | Route                               | Description                   |
| ------ | ----------------------------------- | ----------------------------- |
| GET    | `/api/board/referrer/profile`       | Get user's referrer profile   |
| POST   | `/api/board/referrer/register`      | Register as referrer          |
| PATCH  | `/api/board/referrer/profile`       | Update profile                |
| PATCH  | `/api/board/referrer/availability`  | Toggle availability           |
| GET    | `/api/board/referrer/requests`      | List incoming requests        |
| PATCH  | `/api/board/referrer/requests/[id]` | Accept/decline request        |
| GET    | `/api/board/referrals`              | List public referrers         |
| GET    | `/api/board/referrals/[id]`         | Get referrer detail           |
| POST   | `/api/board/referrals/request`      | Request referral (w/ payment) |
| GET    | `/api/board/referrals/my-requests`  | List candidate's requests     |
| GET    | `/api/board/profile`                | Get candidate profile         |
| POST   | `/api/board/profile`                | Create/update candidate       |
| GET    | `/api/board/matches`                | Get matched referrers         |
| POST   | `/api/board/matches`                | Calculate matches             |
| POST   | `/api/internal/match`               | Batch matching (internal)     |

### Admin Endpoints

| Method | Route                              | Description             |
| ------ | ---------------------------------- | ----------------------- |
| GET    | `/api/admin/referrers`             | List all referrers      |
| POST   | `/api/admin/referrers/[id]/verify` | Approve/reject referrer |

### Internal Endpoints

| Method | Route                  | Description     |
| ------ | ---------------------- | --------------- |
| POST   | `/api/internal/scrape` | Trigger scraper |
| POST   | `/api/internal/match`  | Run matching    |

### Webhook Endpoints

| Method | Route                  | Description             |
| ------ | ---------------------- | ----------------------- |
| POST   | `/api/webhooks/stripe` | Stripe payment webhooks |

### External Integrations

| Service | Purpose             | Status        |
| ------- | ------------------- | ------------- |
| Stripe  | Payment processing  | ✅ Configured |
| Resend  | Email notifications | ✅ Configured |
| Upstash | Redis caching       | ✅ Configured |

---

## Integration Points

### EasyResume Integration

| Integration Point | Status      | Description                          |
| ----------------- | ----------- | ------------------------------------ |
| Shared Auth       | ✅ Complete | Same Google OAuth across products    |
| Welcome Page      | ✅ Complete | Post-login product selection         |
| Header Navigation | ✅ Complete | Links to both products               |
| Resume Linking    | 🔲 Planned  | Link applications to resume versions |
| Deep Linking      | 🔲 Planned  | "Build resume for this job"          |

### External Services

| Service        | Integration | Purpose             |
| -------------- | ----------- | ------------------- |
| Google OAuth   | ✅ Complete | User authentication |
| Greenhouse API | ✅ Complete | Job data fetching   |
| Lever API      | ✅ Complete | Job data fetching   |
| Stripe         | 🔲 Planned  | Payment processing  |
| Resend         | 🔲 Planned  | Email notifications |

---

## Performance Considerations

### Current Metrics

| Metric           | Target | Status            |
| ---------------- | ------ | ----------------- |
| Search latency   | < 2s   | Tested            |
| Page load        | < 3s   | Tested            |
| Scraper timeout  | 30s    | Configurable      |
| Concurrent users | 100    | Load test planned |

### Optimization Strategies

| Strategy             | Implementation                       |
| -------------------- | ------------------------------------ |
| Caching              | Redis for search results (60s TTL)   |
| Database indexing    | GIN for FTS, indexes on foreign keys |
| Pagination           | Offset-based with 20 items per page  |
| API rate limiting    | Per-user limits on search            |
| Scraper optimization | Sequential processing with timeout   |

---

## Security

### Authentication

- Google OAuth via Better Auth
- Session stored in HTTP-only cookies
- Protected routes via middleware

### Authorization

| Role      | Access                          |
| --------- | ------------------------------- |
| CANDIDATE | Jobs, Saved, Tracker, Referrals |
| REFERRER  | + Referrer registration         |
| ADMIN     | + Admin panel, all management   |
| BOTH      | Full access to all features     |

### Data Protection

- User data isolated per user
- Application data private to owner
- Referrer info anonymized in directory
- Admin actions logged

---

## Monitoring & Logging

### Scraper Logs

Every scrape run creates a log entry with:

- Company ID
- Trigger source (cron/api/manual)
- Status (RUNNING/SUCCESS/PARTIAL/FAILED)
- Jobs fetched, inserted, updated, deactivated
- Error messages (if any)

### Error Tracking

- Sentry integration configured
- API error responses include error IDs
- Console logging for debugging

---

## Future Enhancements

See [Roadmap](./roadmap.md) for detailed feature planning.
