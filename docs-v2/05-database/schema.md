# Database Schema

> Complete database schema documentation for NeatBoard.

**Version:** 2.0  
**Last Updated:** February 2026

---

## Overview

NeatBoard uses PostgreSQL as its primary database with Prisma ORM. This document describes all database models and their relationships.

---

## Models

### User

The central user entity that can have multiple roles.

```prisma
model User {
  id                   String            @id @default(cuid())
  email                String            @unique
  name                 String?
  image                String?
  emailVerified        DateTime?
  domain               String?           // Email domain
  neatboardRole        NeatboardRole     @default(CANDIDATE)
  subscriptionStatus   SubscriptionStatus @default(FREE)
  subscriptionExpiresAt DateTime?
  onboardingCompleted  Boolean           @default(false)

  // Relations
  resumes              Resume[]
  applications         Application[]
  savedJobs            SavedJob[]
  sessions             Session[]
  accounts             Account[]
  candidateProfile     CandidateProfile?
  referrerProfile      ReferrerProfile?
  adminAuditLogs       AdminAuditLog[]

  createdAt            DateTime          @default(now())
  updatedAt            DateTime          @updatedAt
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

### Resume & ResumeVersion

A user can have multiple resumes, each with multiple versions for different job applications.

```prisma
model Resume {
  id        String          @id @default(cuid())
  userId    String
  name      String
  isPrimary Boolean         @default(false)

  user      User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  versions  ResumeVersion[]

  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt

  @@index([userId])
}

model ResumeVersion {
  id           String   @id @default(cuid())
  resumeId     String
  content      Json     // Rich content structure
  templateId   String
  jobTitle     String?
  tailoredFor  Job ID if tailored
  keywords     String[] @default([])
  isPublished  Boolean  @default(false)

  resume       String?  // Resume   @relation(fields: [resumeId], references: [id], onDelete: Cascade)

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([resumeId])
}
```

### Company

Employer companies on the platform.

```prisma
model Company {
  id               String            @id @default(cuid())
  name             String
  slug             String            @unique
  careerPageUrl    String?
  logoUrl          String?
  industry         String?
  tier             CompanyTier       @default(STANDARD)
  atsType          AtsType
  atsIdentifier    String?
  isActive         Boolean           @default(true)

  jobs             Job[]
  referrerProfiles ReferrerProfile[]
  scrapeLogs       ScrapeLog[]

  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt
}

enum CompanyTier {
  TIER1      // Enterprise (Greenhouse, Lever)
  STANDARD   // Mid-market
  STARTUP    // Early stage
}

enum AtsType {
  GREENHOUSE
  LEVER
  WORKDAY
  TALEO
  ASHBY
  CUSTOM
}
```

### Job

Job listings scraped from company career pages.

```prisma
model Job {
  id               String            @id @default(cuid())
  companyId        String
  externalId       String            @unique // ATS ID
  title            String
  location         String?
  locationType     LocationType?
  employmentType   EmploymentType?
  experienceLevel  ExperienceLevel?
  department       String?
  description      String?           @db.Text
  salaryMin        Int?
  salaryMax        Int?
  applicationUrl   String?
  isActive         Boolean           @default(true)
  postedDate       DateTime?
  scrapedAt        DateTime          @default(now())

  company          Company           @relation(fields: [companyId], references: [id])
  applications     Application[]
  savedBy          SavedJob[]

  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt

  @@index([companyId])
  @@index([isActive])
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
```

### Application

Job applications submitted by candidates.

```prisma
model Application {
  id              String                 @id @default(cuid())
  userId          String
  jobId           String
  resumeVersionId String
  stage           ApplicationStage       @default(APPLIED)
  notes           String?                @db.Text
  appliedAt       DateTime              @default(now())

  user            User                  @relation(fields: [userId], references: [id], onDelete: Cascade)
  job             Job                   @relation(fields: [jobId], references: [id], onDelete: Cascade)
  resumeVersion   ResumeVersion         @relation(fields: [resumeVersionId], references: [id])
  history         ApplicationStageHistory[]

  createdAt       DateTime              @default(now())
  updatedAt       DateTime              @updatedAt

  @@unique([userId, jobId]) // One application per job
  @@index([userId])
  @@index([jobId])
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
  id            String   @id @default(cuid())
  applicationId String
  previousStage ApplicationStage?
  newStage      ApplicationStage
  changedAt     DateTime @default(now())

  application   Application @relation(fields: [applicationId], references: [id], onDelete: Cascade)

  @@index([applicationId])
}
```

### SavedJob

Jobs bookmarked by users.

```prisma
model SavedJob {
  id        String   @id @default(cuid())
  userId    String
  jobId     String

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  job       Job      @relation(fields: [jobId], references: [id], onDelete: Cascade)

  savedAt   DateTime @default(now())

  @@unique([userId, jobId])
  @@index([userId])
}
```

### ReferrerProfile & ReferralRequest

The referral system connecting candidates with employees.

```prisma
model ReferrerProfile {
  id                  String              @id @default(cuid())
  userId              String              @unique
  companyId           String
  jobTitle            String
  department           String?
  linkedinUrl         String?
  targetSkills        String[]            @default([])
  minExperience       Int                 @default(0)
  maxExperience       Int                 @default(10)
  monthlyLimit        Int                 @default(5)
  verificationStatus  VerificationStatus  @default(PENDING)
  verificationNote    String?
  isActive            Boolean             @default(true)

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  company             Company             @relation(fields: [companyId], references: [id])
  referralRequests    ReferralRequest[]
  referralMatches    ReferralMatch[]

  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  @@index([companyId])
}

enum VerificationStatus {
  PENDING
  VERIFIED
  REJECTED
}

model ReferralRequest {
  id                  String              @id @default(cuid())
  candidateId         String
  referrerProfileId   String
  message             String?             @db.Text
  status              ReferralRequestStatus @default(PENDING)
  paymentStatus       PaymentStatus       @default(NOT_REQUIRED)
  amount              Int?
  stripePaymentId     String?
  referredAt          DateTime?

  candidate           User                @relation(fields: [candidateId], references: [id])
  referrerProfile     ReferrerProfile     @relation(fields: [referrerProfileId], references: [id], onDelete: Cascade)

  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  @@index([candidateId])
  @@index([referrerProfileId])
}

enum ReferralRequestStatus {
  PENDING
  ACCEPTED
  DECLINED
  REFERRED
  COMPLETED
  CANCELLED
}

enum PaymentStatus {
  NOT_REQUIRED
  PENDING
  COMPLETED
  REFUNDED
  FAILED
}

model ReferralMatch {
  id                  String   @id @default(cuid())
  candidateId         String
  referrerProfileId   String
  score               Int      // 0-100
  matchReasons        String[]

  referrerProfile     ReferrerProfile @relation(fields: [referrerProfileId], references: [id], onDelete: Cascade)

  createdAt           DateTime @default(now())

  @@index([candidateId])
}
```

### CandidateProfile

Additional profile information for candidates seeking jobs.

```prisma
model CandidateProfile {
  id              String   @id @default(cuid())
  userId          String   @unique
  targetRoles     String[] @default([])
  targetCompanies String[] @default([])
  yearsExperience Int?
  location        String?
  remoteOnly      Boolean  @default(false)

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([userId])
}
```

### Admin & Platform Models

```prisma
model AdminAuditLog {
  id          String   @id @default(cuid())
  adminId     String
  action      String
  targetType  String
  targetId    String?
  details     Json?
  ipAddress   String?
  userAgent   String?

  admin       User     @relation(fields: [adminId], references: [id])

  createdAt   DateTime @default(now())

  @@index([adminId])
  @@index([targetType, targetId])
}

model PlatformSettings {
  id                        String   @id @default("default")
  platformName              String   @default("NeatBoard")
  supportEmail              String?
  defaultReferralPrice      Int      @default(5000) // cents
  maxReferrersPerUser      Int      @default(3)
  referralPriceEnabled     Boolean  @default(true)
  scrapeScheduleCron       String   @default("0 */6 * * *")
  emailNotificationsEnabled Boolean  @default(true)

  updatedAt   DateTime @updatedAt
}

model AllowedDomain {
  id        String   @id @default(cuid())
  domain    String   @unique
  label     String?
  isActive  Boolean  @default(true)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model ScrapeLog {
  id          String      @id @default(cuid())
  companyId   String
  status      ScrapeStatus
  jobsFound   Int         @default(0)
  jobsUpdated Int         @default(0)
  jobsDeleted Int         @default(0)
  errorMessage String?

  company     Company     @relation(fields: [companyId], references: [id])

  createdAt   DateTime    @default(now())

  @@index([companyId])
  @@index([status])
}

enum ScrapeStatus {
  RUNNING
  SUCCESS
  PARTIAL
  FAILED
}
```

### Authentication Models

```prisma
model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expiresAt    DateTime

  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime

  @@unique([identifier, value])
}
```

---

## Relationships Diagram

```
User
├── resumes → Resume
│   └── versions → ResumeVersion
├── applications → Application
│   └── history → ApplicationStageHistory
├── savedJobs → SavedJob
├── candidateProfile → CandidateProfile
├── referrerProfile → ReferrerProfile
│   ├── referralRequests → ReferralRequest
│   └── referralMatches → ReferralMatch
└── adminAuditLogs → AdminAuditLog

Company
├── jobs → Job
│   ├── applications → Application
│   └── savedBy → SavedJob
├── referrerProfiles → ReferrerProfile
└── scrapeLogs → ScrapeLog
```

---

## Related Documentation

- [Technical Architecture](./03-technical/architecture.md)
- [Entity Relationships](./relationships.md)
- [Developer Setup](./06-guides/developer-setup.md)
