# 06 — API Contracts

> All NeatBoard API routes, Server Actions, request/response shapes, and error contracts. Follows the same global response format as EasyResume.

---

## Global Response Format

```typescript
// Success
{ success: true; data: T; error: null }

// Error
{
  success: false;
  data: null;
  error: {
    code: string;       // "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED" | "FORBIDDEN" | "RATE_LIMITED"
    message: string;    // human-readable
    details?: any;      // field-level errors if applicable
  }
}
```

All routes follow the same HTTP status codes as EasyResume (`200`, `201`, `400`, `401`, `403`, `404`, `429`, `500`).

---

## 1. Jobs API

### `GET /api/board/jobs`

Returns paginated job listings with optional filters.

```typescript
// Query Params
interface JobListParams {
  q?: string;           // keyword search
  location?: string;
  type?: EmploymentType;
  level?: ExperienceLevel;
  locationType?: LocationType;
  company?: string;     // company slug
  posted?: '24h' | '7d' | '30d';
  page?: number;        // default: 1
  limit?: number;       // default: 20, max: 50
}

// Response 200
{
  success: true;
  data: {
    jobs: JobCard[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    }
  }
}

interface JobCard {
  id: string;
  title: string;
  company: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  location: string | null;
  locationType: LocationType | null;
  employmentType: EmploymentType | null;
  experienceLevel: ExperienceLevel | null;
  department: string | null;
  postedDate: string | null;   // ISO date string
  isSaved?: boolean;           // only populated when authenticated
}
```

---

### `GET /api/board/jobs/[jobId]`

Returns full job detail.

```typescript
// Response 200
{
  success: true;
  data: {
    job: JobDetail;
    isSaved: boolean;          // false if unauthenticated
    isTracked: boolean;        // false if unauthenticated
  }
}

interface JobDetail extends JobCard {
  description: string | null;
  requirements: string | null;
  applicationUrl: string;
  scrapedAt: string;
}

// Error 404
{ success: false; error: { code: "NOT_FOUND"; message: "Job not found" } }
```

---

## 2. Saved Jobs API

> All endpoints require authentication.

### `POST /api/board/jobs/[jobId]/save`

Save a job.

```typescript
// Response 201
{ success: true; data: { savedJobId: string } }

// Error 409 (already saved)
{ success: false; error: { code: "CONFLICT"; message: "Job already saved" } }
```

### `DELETE /api/board/jobs/[jobId]/save`

Unsave a job.

```typescript
// Response 200
{ success: true; data: { jobId: string } }

// Error 404
{ success: false; error: { code: "NOT_FOUND"; message: "Saved job not found" } }
```

### `GET /api/board/saved`

Get user's saved jobs.

```typescript
// Response 200
{
  success: true;
  data: {
    savedJobs: Array<{
      savedJobId: string;
      savedAt: string;
      job: JobCard;
    }>
  }
}
```

---

## 3. Application Tracker API

> All endpoints require authentication.

### `GET /api/board/applications`

Get all applications for current user.

```typescript
// Response 200
{
  success: true;
  data: {
    applications: ApplicationSummary[];
    counts: Record<ApplicationStage, number>;  // count per stage column
  }
}

interface ApplicationSummary {
  id: string;
  stage: ApplicationStage;
  appliedDate: string;
  updatedAt: string;
  daysSinceUpdate: number;
  notes: string | null;
  followUpDate: string | null;
  resumeVersion: {
    id: string;
    label: string;
  } | null;
  job: {        // null if manual entry
    id: string;
    title: string;
    company: { name: string; logoUrl: string | null };
    location: string | null;
    applicationUrl: string;
  } | null;
  // Manual entry fields (when job is null)
  manualTitle: string | null;
  manualCompany: string | null;
  manualUrl: string | null;
}
```

### `POST /api/board/applications`

Log a new application.

```typescript
// Request
interface CreateApplicationRequest {
  jobId?: string;           // link to NeatBoard job
  manualTitle?: string;     // required if jobId not provided
  manualCompany?: string;
  manualUrl?: string;
  stage?: ApplicationStage; // default: APPLIED
  appliedDate?: string;     // default: now
}

// Response 201
{
  success: true;
  data: { application: ApplicationSummary }
}

// Error 409 (already tracked)
{ success: false; error: { code: "CONFLICT"; message: "Job already in tracker" } }
```

### `PATCH /api/board/applications/[appId]`

Update an application (stage, notes, follow-up date, resume version).

```typescript
// Request
interface UpdateApplicationRequest {
  stage?: ApplicationStage;
  notes?: string;
  followUpDate?: string | null;
  resumeVersionId?: string | null;
  manualTitle?: string;
  manualCompany?: string;
  manualUrl?: string;
}

// Response 200
{ success: true; data: { application: ApplicationSummary } }

// Stage change automatically records ApplicationStageHistory entry
```

### `DELETE /api/board/applications/[appId]`

Remove application from tracker.

```typescript
// Response 200
{ success: true; data: { applicationId: string } }
```

### `GET /api/board/applications/[appId]/history`

Get stage change history.

```typescript
// Response 200
{
  success: true;
  data: {
    history: Array<{
      id: string;
      fromStage: ApplicationStage | null;
      toStage: ApplicationStage;
      changedAt: string;
      note: string | null;
    }>
  }
}
```

---

## 4. Companies API

### `GET /api/board/companies`

Get active companies for filters.

```typescript
// Response 200
{
  success: true;
  data: {
    companies: Array<{
      id: string;
      name: string;
      slug: string;
      logoUrl: string | null;
      industry: string | null;
    }>
  }
}
```

---

## 5. Referral API (Phase 2)

### `GET /api/board/referrals`

Get active verified referrers.

```typescript
// Query Params
interface ReferralListParams {
  company?: string;
  skills?: string;     // comma-separated
  minExp?: number;
  maxExp?: number;
  page?: number;
}

// Response 200
{
  success: true;
  data: {
    referrers: ReferrerCard[];
    pagination: PaginationMeta;
  }
}

interface ReferrerCard {
  id: string;           // referrerProfile.id
  company: {
    name: string;
    logoUrl: string | null;
    tier: CompanyTier;
  };
  department: string | null;
  targetSkills: string[];
  minExperience: number;
  maxExperience: number;
  slotsRemaining: number;   // monthlyLimit - referralsThisMonth
  notes: string | null;
  // Identity hidden: no name/email until matched
}
```

### `POST /api/board/referrals/request`

Request a referral from a referrer.

```typescript
// Request
interface ReferralRequestBody {
  referrerProfileId: string;
  message: string;          // max 200 chars
}

// Response 201 (premium user, no payment)
{
  success: true;
  data: {
    referralRequest: {
      id: string;
      status: "PENDING";
      paymentRequired: false;
    }
  }
}

// Response 402 (free user — needs payment)
{
  success: false;
  error: {
    code: "PAYMENT_REQUIRED";
    message: "Subscribe or pay to send referral request";
    details: {
      amount: number;           // in cents
      checkoutUrl: string;      // Stripe Checkout URL
    }
  }
}
```

### `POST /api/board/referrals/checkout`

Create Stripe Checkout session for per-referral payment.

```typescript
// Request
{ referrerProfileId: string; candidateMessage: string }

// Response 200
{
  success: true;
  data: {
    checkoutUrl: string;    // redirect to Stripe
    sessionId: string;
  }
}
```

### `GET /api/board/referrals/my-requests`

Get current user's sent referral requests.

```typescript
// Response 200
{
  success: true;
  data: {
    requests: Array<{
      id: string;
      status: ReferralRequestStatus;
      paymentStatus: PaymentStatus;
      company: { name: string; logoUrl: string | null };
      department: string | null;
      createdAt: string;
      updatedAt: string;
    }>
  }
}
```

### `PATCH /api/board/referrals/requests/[requestId]/respond`

Referrer accepts or declines a request.

```typescript
// Request
{ action: "ACCEPT" | "DECLINE"; note?: string }

// Response 200
{ success: true; data: { request: { id: string; status: ReferralRequestStatus } } }
// On ACCEPT: both users notified, contact info shared
```

---

## 6. Referrer Profile API (Phase 2)

### `POST /api/board/referrer/register`

Register as a referrer.

```typescript
// Request
interface RegisterReferrerRequest {
  companyId: string;
  jobTitle: string;
  department?: string;
  linkedinUrl?: string;
  targetSkills: string[];
  minExperience: number;
  maxExperience: number;
  monthlyLimit: number;
  notes?: string;
}

// Response 201
{ success: true; data: { referrerProfile: { id: string; status: "PENDING" } } }
```

### `PATCH /api/board/referrer/profile`

Update referrer criteria.

```typescript
// Request: same fields as register (all optional)

// Response 200
{ success: true; data: { referrerProfile: ReferrerCard } }
```

### `PATCH /api/board/referrer/availability`

Toggle availability.

```typescript
// Request
{ isActive: boolean }

// Response 200
{ success: true; data: { isActive: boolean } }
```

---

## 7. Admin API

> Requires ADMIN role. Protected by middleware.

### `GET /api/admin/referrers`

List referrer applications for verification.

```typescript
// Query: status?: "PENDING" | "VERIFIED" | "REJECTED"

// Response 200
{
  success: true;
  data: {
    referrers: Array<{
      id: string;
      user: { name: string; email: string };
      company: { name: string };
      jobTitle: string;
      department: string | null;
      linkedinUrl: string | null;
      status: VerificationStatus;
      submittedAt: string;
    }>
  }
}
```

### `POST /api/admin/referrers/[profileId]/verify`

Approve or reject a referrer.

```typescript
// Request
{ action: "APPROVE" | "REJECT"; note?: string }

// Response 200
{ success: true; data: { referrerProfile: { id: string; status: VerificationStatus } } }
```

### `POST /api/admin/companies`

Add a new company for scraping.

```typescript
// Request
interface AddCompanyRequest {
  name: string;
  slug: string;
  careerPageUrl?: string;
  logoUrl?: string;
  industry?: string;
  tier?: CompanyTier;
  atsType: AtsType;
  atsIdentifier?: string;
}

// Response 201
{ success: true; data: { company: Company } }
```

### `POST /api/admin/domains`

Add an allowed domain.

```typescript
// Request
{ domain: string; label?: string }

// Response 201
{ success: true; data: { allowedDomain: AllowedDomain } }
```

---

## 8. Internal API (Worker-Accessible)

> Protected with `x-internal-secret` header. Never exposed to client.

### `POST /api/internal/scrape`

Trigger scraping for all active companies or a specific one.

```typescript
// Headers: x-internal-secret: process.env.INTERNAL_SECRET

// Request
{ companyId?: string }    // omit for all active companies

// Response 202 (Accepted, async)
{
  success: true;
  data: {
    queued: number;        // companies queued
    message: string;
  }
}
```

### `POST /api/internal/match`

Trigger referral matching for a referrer profile.

```typescript
// Headers: x-internal-secret

// Request
{ referrerProfileId: string }

// Response 202
{
  success: true;
  data: {
    candidatesScored: number;
    notificationsSent: number;
  }
}
```

---

## 9. Webhooks

### `POST /api/webhooks/stripe`

Stripe payment webhook. Processes `checkout.session.completed` and `customer.subscription.*` events.

```typescript
// Headers: stripe-signature (validated with STRIPE_WEBHOOK_SECRET)

// Handles:
// - checkout.session.completed → activate referral request
// - customer.subscription.created → set user to PREMIUM
// - customer.subscription.deleted → downgrade to FREE

// Response 200 (always — Stripe retries if non-200)
{ received: true }
```

---

## 10. Server Actions (used within Next.js pages)

These replace API calls for mutations triggered from RSC or form actions.

```typescript
// job.actions.ts
export async function saveJob(jobId: string): Promise<ActionResult>
export async function unsaveJob(jobId: string): Promise<ActionResult>

// application.actions.ts
export async function createApplication(data: CreateApplicationRequest): Promise<ActionResult<ApplicationSummary>>
export async function updateApplicationStage(appId: string, stage: ApplicationStage): Promise<ActionResult>
export async function updateApplicationNotes(appId: string, notes: string): Promise<ActionResult>
export async function deleteApplication(appId: string): Promise<ActionResult>
export async function linkResumeVersion(appId: string, resumeVersionId: string): Promise<ActionResult>

// referral.actions.ts (Phase 2)
export async function registerAsReferrer(data: RegisterReferrerRequest): Promise<ActionResult>
export async function updateReferrerCriteria(data: Partial<RegisterReferrerRequest>): Promise<ActionResult>
export async function toggleReferrerAvailability(isActive: boolean): Promise<ActionResult>

// admin.actions.ts
export async function verifyReferrer(profileId: string, action: "APPROVE" | "REJECT", note?: string): Promise<ActionResult>
export async function addCompany(data: AddCompanyRequest): Promise<ActionResult>
export async function addAllowedDomain(domain: string, label?: string): Promise<ActionResult>
```
