# Technical Architecture

> Comprehensive technical architecture documentation for developers and engineers.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. System Overview

### 1.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │   Browser   │  │   Mobile    │  │    API      │  │   Webhooks  │       │
│  │  (Next.js)  │  │  (PWA)      │  │  Consumers  │  │   (Stripe)  │       │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘       │
└─────────┼────────────────┼────────────────┼────────────────┼───────────────┘
          │                │                │                │
          ▼                ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            NEXT.JS SERVER                                    │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                    Next.js 16 (App Router)                            │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │   │
│  │  │  Pages/API  │  │ Server      │  │ Middleware  │  │  Static     │ │   │
│  │  │  Routes     │  │ Actions     │  │ (Auth)      │  │  Assets     │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          BUSINESS LOGIC LAYER                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │  Resume    │  │    Job      │  │  Referral   │  │   Admin     │       │
│  │  Service   │  │   Service   │  │   Service   │  │   Service   │       │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘       │
└─────────────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATA LAYER                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │  Prisma    │  │  PostgreSQL │  │    Redis    │  │    S3/Blob  │       │
│  │  ORM       │  │  Database   │  │  (Upstash) │  │  Storage    │       │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘       │
└─────────────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           EXTERNAL SERVICES                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │  Stripe    │  │   Resend   │  │  Greenhouse │  │   Google    │       │
│  │  (Payments)│  │  (Email)   │  │   (Jobs)    │  │   (OAuth)   │       │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘       │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Core Principles

| Principle           | Implementation                                                       |
| ------------------- | -------------------------------------------------------------------- |
| **Server-First**    | Use Server Components by default, Client Components only when needed |
| **Type Safety**     | TypeScript everywhere, Prisma for DB types                           |
| **Security**        | Server-side auth, HTTP-only cookies, CSRF protection                 |
| **Performance**     | Edge caching, Redis for sessions, lazy loading                       |
| **Maintainability** | Modular architecture, separation of concerns                         |

---

## 2. Technology Stack

### 2.1 Frontend

| Technology      | Version | Purpose                         |
| --------------- | ------- | ------------------------------- |
| Next.js         | 16.x    | React framework with App Router |
| React           | 19.x    | UI library                      |
| Tailwind CSS    | 4.x     | Styling                         |
| TypeScript      | 5.x     | Type safety                     |
| Zustand         | -       | Client state management         |
| React Hook Form | -       | Form handling                   |
| Zod             | -       | Schema validation               |
| Framer Motion   | -       | Animations                      |
| @dnd-kit        | -       | Drag and drop                   |

### 2.2 Backend

| Technology  | Version | Purpose                      |
| ----------- | ------- | ---------------------------- |
| Next.js     | 16.x    | API routes & server actions  |
| Prisma      | 7.x     | ORM & database access        |
| PostgreSQL  | 15.x    | Primary database             |
| Redis       | -       | Caching & sessions (Upstash) |
| Better Auth | -       | Authentication               |

### 2.3 Infrastructure & Services

| Technology | Purpose              |
| ---------- | -------------------- |
| Stripe     | Payment processing   |
| Resend     | Transactional email  |
| Vercel     | Hosting & deployment |
| GitHub     | Source control       |

---

## 3. Application Structure

### 3.1 Directory Structure

```
src/
├── actions/              # Server Actions
│   ├── auth.actions.ts
│.ts
│     ├── resume.actions └── version.actions.ts
│
├── app/                  # Next.js App Router
│   ├── (admin)/         # Admin route group
│   │   └── admin/       # Admin pages
│   ├── (auth)/          # Auth route group
│   │   ├── login/
│   │   ├── register/
│   │   └── create-password/
│   ├── (board)/         # Job board route group
│   │   └── board/
│   ├── (dashboard)/     # Dashboard   │   └── dashboard/
│   route group
│ ├── api/             # API routes
│   │   ├── admin/       # Admin API
│   │   ├── auth/        # Auth API
│   │   ├── board/       # Board API
│   │   ├── webhooks/    # Webhooks
│   │   └── internal/    # Internal API
│   ├── editor/          # Resume editor
│   └── layout.tsx       # Root layout
│
├── components/           # React components
│   ├── admin/           # Admin components
│   ├── board/           # Board components
│   ├── dashboard/       # Dashboard components
│   ├── editor/          # Editor components
│   ├── layout/          # Layout components
│   ├── pdf/             # PDF rendering
│   └── ui/              # Shared UI
│
├── hooks/               # Custom React hooks
│
├── lib/                 # Utilities
│   ├── db.ts           # Prisma client
│   ├── admin-auth.ts   # Admin auth
│   └── audit-log.ts    # Audit logging
│
├── modules/             # Business logic (services)
│   ├── application/
│   ├── auth/
│   ├── candidate/
│   ├── company/
│   ├── domain/
│   ├── export/
│   ├── job/
│   ├── keyword/
│   ├── referrer/
│   ├── resume/
│   ├── scraper/
│   ├── template/
│   └── version/
│
├── store/               # Zustand stores
│
└── types/               # TypeScript types
```

### 3.2 Route Groups

| Group       | Path              | Purpose               |
| ----------- | ----------------- | --------------------- |
| (admin)     | /admin/\*         | Admin portal pages    |
| (auth)      | /login, /register | Authentication pages  |
| (board)     | /board/\*         | Job board & referrals |
| (dashboard) | /dashboard/\*     | Resume builder        |
| (root)      | /editor/\*        | Resume editor         |

---

## 4. Authentication & Authorization

### 4.1 Authentication Flow

```
User Login Flow:
1. User visits /login
2. User enters email/password OR clicks "Sign in with Google"
3. If email/password:
   - POST to /api/auth/sign-in
   - Validate credentials against database
   - Create session, return HTTP-only cookie
4. If Google OAuth:
   - Redirect to Google OAuth
   - Google redirects back with auth code
   - Exchange code for tokens
   - Create/update user in database
   - Create session
5. User is redirected to /dashboard
```

### 4.2 Authorization Levels

| Role      | Access                            |
| --------- | --------------------------------- |
| Anonymous | Public pages only                 |
| CANDIDATE | Resume builder, job board, apply  |
| REFERRER  | Job board, referral dashboard     |
| BOTH      | All candidate + referrer features |
| ADMIN     | All above + admin portal          |

### 4.3 Admin Authentication

```typescript
// Admin middleware check
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.neatboardRole !== "ADMIN") {
    throw new Error("Admin access required");
  }

  return user;
}
```

---

## 5. Database Design

### 5.1 Core Entities

```
User
├── id, email, name, image
├── neatboardRole (CANDIDATE|REFERRER|BOTH|ADMIN)
├── subscriptionStatus
├── resumes (1:m)
├── applications (1:m)
├── savedJobs (1:m)
├── candidateProfile? (1:1)
└── referrerProfile? (1:1)

Resume
├── id, userId, name, isPrimary
└── versions (1:m)

ResumeVersion
├── id, resumeId, content, templateId
├── jobTitle?, tailoredFor?
└── keywords (json)

Company
├── id, name, slug, careerPageUrl
├── atsType, atsIdentifier
├── tier (TIER1|STANDARD|STARTUP)
└── jobs (1:m)

Job
├── id, companyId, externalId
├── title, location, salary
├── isActive
├── applications (1:m)
└── savedBy (m:m)

Application
├── id, userId, jobId
├── stage (APPLIED|...)
├── notes
└── history (1:m)

ReferrerProfile
├── id, userId, companyId
├── jobTitle, department
├── verificationStatus
└── referralRequests (1:m)

ReferralRequest
├── id, candidateId, referrerProfileId
├── status (PENDING|ACCEPTED|...)
├── paymentStatus
└── amount
```

### 5.2 See Also

- [Database Schema](./database-schema.md)
- [Entity Relationships](./relationships.md)

---

## 6. API Design

### 6.1 API Architecture

All APIs follow RESTful conventions:

| Method | Usage            |
| ------ | ---------------- |
| GET    | Retrieve data    |
| POST   | Create resources |
| PATCH  | Update resources |
| DELETE | Remove resources |

### 6.2 API Routes

```
/api
├── /auth/[...all]       # Better Auth endpoints
├── /admin
│   ├── /users          # User management
│   ├── /companies      # Company management
│   ├── /jobs           # Job management
│   ├── /domains        # Domain management
│   ├── /settings       # Platform settings
│   └── /audit          # Audit logs
├── /board
│   ├── /jobs           # Job listings
│   ├── /companies      # Company listings
│   ├── /applications   # User applications
│   ├── /saved          # Saved jobs
│   ├── /referrals      # Referral system
│   ├── /referrer       # Referrer profiles
│   └── /matches        # Match API
├── /internal
│   ├── /scrape         # Scrape trigger
│   └── /match          # Batch matching
├── /webhooks
│   └── /stripe         # Stripe webhooks
├── /export/[versionId] # PDF export
├── /keywords/analyze   # Keyword analysis
└── /preview            # HTML preview
```

### 6.3 Response Format

```typescript
// Success response
{
  "success": true,
  "data": { ... }
}

// Error response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is required"
  }
}
```

---

## 7. Key Modules

### 7.1 Resume Service

**Location:** `src/modules/resume/`

**Responsibilities:**

- CRUD operations for resumes and versions
- Content validation
- Template application

**Key Functions:**

```typescript
createResume(userId: string, data: CreateResumeDTO): Promise<Resume>
createVersion(resumeId: string, data: CreateVersionDTO): Promise<ResumeVersion>
duplicateVersion(versionId: string): Promise<ResumeVersion>
deleteResume(resumeId: string): Promise<void>
```

### 7.2 Export Service

**Location:** `src/modules/export/`

**Responsibilities:**

- Convert resume content to PDF
- Apply template styling
- Handle download delivery

**Key Functions:**

```typescript
generatePDF(versionId: string): Promise<Buffer>
renderHTML(versionId: string): Promise<string>
```

### 7.3 Scraper Service

**Location:** `scraper-worker/`

**Responsibilities:**

- Scrape jobs from ATS providers
- Parse and normalize job data
- Detect new/updated/deleted jobs

**Supported ATS:**

- Greenhouse
- Lever
- Workday
- Taleo
- Ashby
- Custom

### 7.4 Matching Service

**Location:** `src/modules/referrer/`

**Responsibilities:**

- Calculate match scores between candidates and referrers
- Generate match recommendations
- Batch processing for notifications

**Match Score Algorithm:**

```
score = skillMatch (40%) + experienceMatch (30%) + availability (20%) + bonus (10%)
```

---

## 8. Security

### 8.1 Authentication Security

- HTTP-only session cookies
- CSRF protection via SameSite cookies
- Rate limiting on auth endpoints
- Account lockout after failed attempts

### 8.2 Data Security

- Row-level security in PostgreSQL
- Input validation with Zod
- SQL injection prevention via Prisma
- XSS prevention via React

### 8.3 API Security

- Admin routes require ADMIN role
- Internal API requires secret key
- Webhook signature verification (Stripe)
- Request rate limiting

---

## 9. Performance

### 9.1 Caching Strategy

| Data          | Cache | TTL    |
| ------------- | ----- | ------ |
| Job listings  | Redis | 5 min  |
| Company data  | Redis | 1 hour |
| Session       | Redis | 7 days |
| Static assets | CDN   | 1 year |

### 9.2 Performance Targets

| Metric                 | Target  |
| ---------------------- | ------- |
| First Contentful Paint | < 1.5s  |
| Time to Interactive    | < 3s    |
| API Response (p95)     | < 200ms |
| PDF Generation         | < 5s    |

---

## 10. Deployment

### 10.1 Environment Overview

| Environment | URL                   | Purpose                |
| ----------- | --------------------- | ---------------------- |
| Development | localhost:3000        | Local development      |
| Staging     | staging.neatboard.com | Pre-production testing |
| Production  | neatboard.com         | Live application       |

### 10.2 Deployment Pipeline

```
Git Push → GitHub Actions
    ↓
Build & Test
    ↓
Lint & TypeCheck
    ↓
Deploy to Vercel
    ↓
Database Migration
    ↓
Health Check
```

---

## Related Documentation

- [Developer Setup Guide](../06-guides/developer-setup.md)
- [API Documentation](../04-api/overview.md)
- [Database Schema](../05-database/schema.md)
- [Deployment Guide](../06-guides/deployment.md)
