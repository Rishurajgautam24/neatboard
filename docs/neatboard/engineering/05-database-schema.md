# 05 — Database Schema

> NeatBoard extends the existing EasyResume PostgreSQL schema. Existing tables (`users`, `sessions`, `accounts`, `verifications`, `resumes`, `resume_versions`, `templates`) are unchanged. New NeatBoard tables are additive.

---

## 1. Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Primary keys | **cuid2** (consistent with EasyResume) | Collision-safe, no enumeration |
| ORM | **Prisma** (existing) | Type-safe, migration-managed |
| Job content | Separate normalized columns (not JSONB) | Queryable, filterable, indexable |
| Full-text search | **tsvector computed column + GIN index** | PostgreSQL FTS, no external dependency |
| Deduplication | **SHA-256 hash unique index** | Deterministic, cross-scrape-run safe |
| Schema evolution | **Additive only** — no existing table modification in Phase 1 | Zero risk to EasyResume |
| Soft deletes | **`isActive` flag** on jobs, companies, referrers | ATS data is never truly deleted |

---

## 2. User Model Extension (Additive Fields)

The existing `User` model is extended via **optional fields and new relations**. No existing fields removed.

```prisma
model User {
  // ── Existing fields (unchanged) ───────────────────────
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  emailVerified Boolean   @default(false)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  resumes       Resume[]
  sessions      Session[]
  accounts      Account[]

  // ── NeatBoard extensions ───────────────────────────────
  domain                String?           // extracted from email on first board access
  neatboardRole         NeatboardRole     @default(CANDIDATE)
  subscriptionStatus    SubscriptionStatus @default(FREE)
  subscriptionExpiresAt DateTime?
  onboardingCompleted   Boolean           @default(false)

  // NeatBoard relations
  savedJobs             SavedJob[]
  applications          Application[]
  referrerProfile       ReferrerProfile?
  referralRequestsSent  ReferralRequest[] @relation("CandidateRequests")
  referralRequestsRecv  ReferralRequest[] @relation("ReferrerRequests")
  referralMatches       ReferralMatch[]

  @@map("users")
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
```

---

## 3. Full Schema: NeatBoard Tables

```prisma
// ─────────────────────────────────────────────
// ALLOWED DOMAINS (Domain Whitelist)
// ─────────────────────────────────────────────

model AllowedDomain {
  id        String   @id @default(cuid())
  domain    String   @unique    // e.g. "columbia.edu", "recurse.com"
  label     String?             // friendly name e.g. "Columbia University"
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("allowed_domains")
}

// ─────────────────────────────────────────────
// COMPANIES
// ─────────────────────────────────────────────

model Company {
  id            String   @id @default(cuid())
  name          String
  slug          String   @unique   // URL-safe identifier e.g. "stripe", "airbnb"
  careerPageUrl String?
  logoUrl       String?
  industry      String?
  tier          CompanyTier @default(STANDARD)
  atsType       AtsType
  atsIdentifier String?             // Greenhouse board token or Lever company slug
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  jobs            Job[]
  referrerProfiles ReferrerProfile[]
  scrapeLogs      ScrapeLog[]

  @@map("companies")
}

enum CompanyTier {
  TIER1      // Top 50 employers (FAANG, unicorns)
  STANDARD
  STARTUP
}

enum AtsType {
  GREENHOUSE
  LEVER
  WORKDAY
  TALEO
  ASHBY
  CUSTOM
}

// ─────────────────────────────────────────────
// JOBS
// ─────────────────────────────────────────────

model Job {
  id              String   @id @default(cuid())
  companyId       String
  externalId      String              // ID from the ATS system
  title           String
  location        String?
  locationType    LocationType?       // REMOTE, HYBRID, ONSITE
  employmentType  EmploymentType?     // FULL_TIME, PART_TIME, CONTRACT, INTERNSHIP
  experienceLevel ExperienceLevel?
  department      String?
  description     String?  @db.Text
  requirements    String?  @db.Text
  applicationUrl  String
  postedDate      DateTime?
  scrapedAt       DateTime @default(now())
  hash            String   @unique    // SHA-256(title+companyId+location)
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  // Computed full-text search column (maintained by trigger or Prisma raw)
  // searchVector  Unsupported("tsvector")?

  company         Company       @relation(fields: [companyId], references: [id])
  savedBy         SavedJob[]
  applications    Application[]

  @@index([companyId])
  @@index([postedDate])
  @@index([location])
  @@index([employmentType])
  @@index([experienceLevel])
  @@index([isActive])
  @@map("jobs")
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

// ─────────────────────────────────────────────
// SAVED JOBS
// ─────────────────────────────────────────────

model SavedJob {
  id        String   @id @default(cuid())
  userId    String
  jobId     String
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  job       Job      @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@unique([userId, jobId])
  @@index([userId])
  @@map("saved_jobs")
}

// ─────────────────────────────────────────────
// APPLICATIONS (Tracker)
// ─────────────────────────────────────────────

model Application {
  id              String            @id @default(cuid())
  userId          String
  jobId           String?            // nullable: user may manually add jobs not in DB
  resumeVersionId String?            // linked EasyResume version
  
  // Manual entry fields (used when jobId is null)
  manualTitle     String?
  manualCompany   String?
  manualUrl       String?

  stage           ApplicationStage  @default(APPLIED)
  appliedDate     DateTime          @default(now())
  notes           String?           @db.Text
  followUpDate    DateTime?
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt

  user            User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  job             Job?              @relation(fields: [jobId], references: [id])
  stageHistory    ApplicationStageHistory[]

  @@index([userId])
  @@index([stage])
  @@map("applications")
}

enum ApplicationStage {
  APPLIED
  PHONE_SCREEN
  INTERVIEW
  OFFER
  REJECTED
  WITHDRAWN
}

model ApplicationStageHistory {
  id            String           @id @default(cuid())
  applicationId String
  fromStage     ApplicationStage?
  toStage       ApplicationStage
  changedAt     DateTime         @default(now())
  note          String?

  application   Application      @relation(fields: [applicationId], references: [id], onDelete: Cascade)

  @@index([applicationId])
  @@map("application_stage_history")
}

// ─────────────────────────────────────────────
// REFERRER PROFILES
// ─────────────────────────────────────────────

model ReferrerProfile {
  id                  String               @id @default(cuid())
  userId              String               @unique
  companyId           String
  jobTitle            String
  department          String?
  linkedinUrl         String?
  verificationStatus  VerificationStatus   @default(PENDING)
  verificationNote    String?              // admin's note on rejection
  isActive            Boolean              @default(false)   // set true after verification
  
  // Referral criteria
  targetSkills        String[]             // e.g. ["React", "TypeScript", "AWS"]
  minExperience       Int                  @default(0)   // years
  maxExperience       Int                  @default(50)
  monthlyLimit        Int                  @default(5)
  referralsThisMonth  Int                  @default(0)
  notes               String?              // visible to candidates

  createdAt           DateTime             @default(now())
  updatedAt           DateTime             @updatedAt

  user                User                 @relation(fields: [userId], references: [id], onDelete: Cascade)
  company             Company              @relation(fields: [companyId], references: [id])
  referralRequests    ReferralRequest[]
  referralMatches     ReferralMatch[]

  @@index([companyId])
  @@index([verificationStatus])
  @@index([isActive])
  @@map("referrer_profiles")
}

enum VerificationStatus {
  PENDING
  VERIFIED
  REJECTED
}

// ─────────────────────────────────────────────
// REFERRAL REQUESTS
// ─────────────────────────────────────────────

model ReferralRequest {
  id               String               @id @default(cuid())
  referrerProfileId String
  candidateId      String
  status           ReferralRequestStatus @default(PENDING)
  
  // Payment
  paymentRequired  Boolean              @default(true)
  paymentAmount    Int?                 // in cents
  paymentStatus    PaymentStatus        @default(NOT_REQUIRED)
  stripePaymentIntentId String?
  
  candidateMessage String?              @db.Text
  createdAt        DateTime             @default(now())
  updatedAt        DateTime             @updatedAt
  completedAt      DateTime?

  referrerProfile  ReferrerProfile      @relation(fields: [referrerProfileId], references: [id])
  candidate        User                 @relation("CandidateRequests", fields: [candidateId], references: [id])

  // Backref to referrer user for convenience
  referrerUserId   String
  referrer         User                 @relation("ReferrerRequests", fields: [referrerUserId], references: [id])

  @@index([referrerProfileId])
  @@index([candidateId])
  @@index([status])
  @@map("referral_requests")
}

enum ReferralRequestStatus {
  PENDING        // request submitted, awaiting referrer action
  ACCEPTED       // referrer accepted, contact shared
  DECLINED       // referrer declined
  REFERRED       // referrer submitted internal referral
  COMPLETED      // candidate reported outcome
  CANCELLED      // candidate cancelled
}

enum PaymentStatus {
  NOT_REQUIRED   // premium subscriber
  PENDING        // awaiting payment
  COMPLETED      // payment succeeded
  REFUNDED       // payment refunded
  FAILED         // payment failed
}

// ─────────────────────────────────────────────
// REFERRAL MATCHES (Notification Engine)
// ─────────────────────────────────────────────

model ReferralMatch {
  id                  String          @id @default(cuid())
  referrerProfileId   String
  candidateId         String
  matchScore          Int             // 0–100
  notificationSent    Boolean         @default(false)
  candidateResponded  Boolean         @default(false)
  createdAt           DateTime        @default(now())

  referrerProfile     ReferrerProfile @relation(fields: [referrerProfileId], references: [id])
  candidate           User            @relation(fields: [candidateId], references: [id])

  @@unique([referrerProfileId, candidateId])   // one match record per referrer-candidate pair
  @@index([candidateId])
  @@map("referral_matches")
}

// ─────────────────────────────────────────────
// SCRAPE LOGS
// ─────────────────────────────────────────────

model ScrapeLog {
  id              String      @id @default(cuid())
  companyId       String
  triggeredBy     String      @default("cron")   // "cron" | "manual"
  status          ScrapeStatus @default(RUNNING)
  jobsFetched     Int?
  jobsInserted    Int?
  jobsUpdated     Int?
  jobsDeactivated Int?
  errorMessage    String?     @db.Text
  startedAt       DateTime    @default(now())
  completedAt     DateTime?

  company         Company     @relation(fields: [companyId], references: [id])

  @@index([companyId])
  @@index([startedAt])
  @@map("scrape_logs")
}

enum ScrapeStatus {
  RUNNING
  SUCCESS
  PARTIAL
  FAILED
}
```

---

## 4. Full-Text Search Setup

FTS is implemented using a **PostgreSQL migration** (not modeled in Prisma directly):

```sql
-- Add computed tsvector column to jobs table
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector('english',
      coalesce(title, '') || ' ' ||
      coalesce(department, '') || ' ' ||
      coalesce(description, '')
    )
  ) STORED;

-- GIN index for fast FTS queries
CREATE INDEX IF NOT EXISTS jobs_search_vector_gin
  ON jobs USING GIN(search_vector);
```

This migration runs as a Prisma custom migration file.

Search query pattern (via Prisma raw):
```typescript
await prisma.$queryRaw`
  SELECT id, title, company_id, location, employment_type, posted_date
  FROM jobs
  WHERE is_active = true
    AND search_vector @@ plainto_tsquery('english', ${query})
  ORDER BY ts_rank(search_vector, plainto_tsquery('english', ${query})) DESC,
           posted_date DESC
  LIMIT 20 OFFSET ${offset}
`
```

---

## 5. Key Indexes Summary

| Table | Column | Type | Purpose |
|-------|--------|------|---------|
| `jobs` | `search_vector` | GIN | Full-text keyword search |
| `jobs` | `posted_date` | B-tree | Sort and date range filters |
| `jobs` | `location` | B-tree | Location filter |
| `jobs` | `employment_type` | B-tree | Type filter |
| `jobs` | `is_active` | B-tree | Filter inactive jobs |
| `jobs` | `hash` | Unique | Deduplication constraint |
| `jobs` | `company_id` | B-tree | Company filter |
| `saved_jobs` | `(user_id, job_id)` | Unique | Prevent duplicate saves |
| `applications` | `user_id` | B-tree | Fetch user's tracker |
| `referrer_profiles` | `is_active` | B-tree | Active referrer listing |

---

## 6. Migration Strategy

1. All NeatBoard tables are created in a **new Prisma migration** (`20260218_neatboard_init`)
2. `User` model changes are additive (new optional columns, new relations)
3. Existing EasyResume migrations remain untouched
4. FTS column is added via a **raw SQL migration file** alongside the Prisma migration
5. Seed data includes: initial AllowedDomains, sample Companies with ATS credentials

---

## 7. Schema Evolution Path

| Phase | Addition |
|-------|----------|
| Phase 1 | Jobs, Companies, SavedJobs, Applications, AllowedDomains, ScrapeLogs |
| Phase 2 | ReferrerProfiles, ReferralRequests, ReferralMatches + User subscription fields |
| Phase 3 | Candidate profile fields (skills, experience years), Review/Rating tables |
