# Technical Architecture

> System design, data models, and technical specifications for EasyResume

---

## 1. Design Principles

| Principle                  | Description                                   |
| -------------------------- | --------------------------------------------- |
| **Modular Monolith**       | Single deployment, clean module boundaries    |
| **Stateless Services**     | No server-side session state (JWT in cookies) |
| **Separation of Concerns** | Presentation → API → Domain → Infrastructure  |
| **Replaceable Components** | Every module has a clear interface boundary   |
| **Fast Iteration**         | Ship weekly, refactor later                   |

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENT                                  │
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                  │
│  │Dashboard │    │  Editor  │    │ Preview  │                  │
│  │   Page   │    │   Page   │    │  Panel   │                  │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘                  │
│       │               │               │                          │
│  ┌────┴───────────────┴───────────────┴──────┐                 │
│  │           Zustand Store (Editor State)     │                 │
│  └─────────────────────┬──────────────────────┘                 │
└────────────────────────┼────────────────────────────────────────┘
                         │ Server Actions / API
┌────────────────────────┼────────────────────────────────────────┐
│                    NEXT.JS SERVER                                │
│                                                                  │
│  ┌─────────────────────┴──────────────────────┐                 │
│  │               API Layer                      │                │
│  │   Route Handlers (PDF, Webhooks)             │                │
│  │   Server Actions (CRUD Mutations)            │                │
│  └─────────────────────┬──────────────────────┘                 │
│                        │                                         │
│  ┌─────────────────────┴──────────────────────┐                 │
│  │              Domain Modules                  │                │
│  │                                              │                │
│  │  ┌────────┐ ┌──────────┐ ┌───────────┐     │                │
│  │  │  Auth  │ │  Resume  │ │  Version  │     │                │
│  │  └────────┘ └──────────┘ └───────────┘     │                │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐    │                │
│  │  │Template  │ │  Export  │ │ Keyword  │    │                │
│  │  └──────────┘ └──────────┘ └──────────┘    │                │
│  └─────────────────────┬──────────────────────┘                 │
│                        │                                         │
│  ┌─────────────────────┴──────────────────────┐                 │
│  │           Infrastructure Layer               │                │
│  │   Prisma ORM → PostgreSQL (Neon)             │                │
│  │   @react-pdf/renderer (PDF Generation)       │                │
│  └──────────────────────────────────────────────┘                │
└──────────────────────────────────────────────────────────────────┘
```

---

## 3. Module Responsibilities

| Module       | Owns                                          | Exposes                                 |
| ------------ | --------------------------------------------- | --------------------------------------- |
| **Auth**     | Registration, login, session, JWT             | `getCurrentUser()`, middleware          |
| **Resume**   | Resume CRUD, ownership checks                 | `createResume()`, `getResumes()`        |
| **Version**  | Version CRUD, master cloning, content storage | `createVersion()`, `cloneFromMaster()`  |
| **Template** | Template config, layout definitions           | `getTemplates()`, `getTemplateConfig()` |
| **Export**   | PDF rendering and generation                  | `exportToPDF(versionId)`                |
| **Keyword**  | Text processing, matching, scoring            | `analyzeKeywords(jd, resume)`           |

### Module Rules

1. Modules do NOT import from each other - communicate through API/action layer
2. Each module is self-contained: service, types, validation schemas
3. Database access only through Prisma in module's service
4. No circular dependencies

---

## 4. Data Flow Patterns

### Resume Editing (Real-time)

```
User Types → Zustand updates → UI re-renders → debounce(2s) → Server Action → Prisma → DB
                                                                                  │
Preview Panel ← Zustand subscribes ← content state                               │
                                                                                  │
                              markSaved() ← success response ────────────────────┘
```

### Version Cloning

```
User clicks "Create Version"
  → Server Action: createVersion(resumeId, jobTitle, company)
  → Fetch master version content (JSONB)
  → JSON.parse → structuredClone → new IDs for all nodes
  → Insert new ResumeVersion row with cloned content
  → Return new version
  → Redirect to /editor/:newVersionId
```

### PDF Export

```
User clicks "Export PDF"
  → POST /api/export/:versionId
  → Fetch version content + template config from DB
  → Render React template to PDF via @react-pdf/renderer
  → Stream PDF response with Content-Disposition header
  → Browser triggers file download
```

### Keyword Analysis

```
User pastes JD → clicks "Analyze"
  → POST /api/keywords/analyze { jobDescription, resumeText }
  → Normalize: lowercase, remove punctuation
  → Tokenize: split into words
  → Filter: remove stop words (150+ words)
  → Count: frequency of each token in JD
  → Compare: JD tokens ∩ Resume tokens
  → Score: (matched / total JD keywords) × 100
  → Return: { matchedKeywords[], missingKeywords[], matchScore }
```

---

## 5. Database Schema

### Entity Relationship Diagram

```
┌──────────┐       ┌──────────────┐       ┌─────────────────┐
│   User   │──1:N──│    Resume    │──1:N──│  ResumeVersion  │
│          │       │              │       │                 │
│ id       │       │ id           │       │ id              │
│ email    │       │ userId    FK │       │ resumeId     FK │
│ name     │       │ title        │       │ label           │
│ ...      │       │ createdAt    │       │ jobTitle        │
└──────────┘       │ updatedAt    │       │ companyName     │
     │              └──────────────┘       │ jobDescription  │
     │1:N                                  │ content   JSONB │
     │              ┌──────────────┐       │ templateId      │
     ├──────────────│   Session    │       │ isMaster        │
     │              └──────────────┘       │ createdAt       │
     │1:N                                  │ updatedAt       │
     │              ┌──────────────┐       └─────────────────┘
     └──────────────│   Account    │
                    └──────────────┘       ┌──────────────┐
                                           │   Template   │
                    ┌──────────────┐       │ (seed data)  │
                    │ Verification │       │ slug (unique)│
                    └──────────────┘       │ layoutConfig │
                                           └──────────────┘
```

### Prisma Schema

```prisma
model User {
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

  @@map("users")
}

model Session {
  id           String   @id @default(cuid())
  userId       String
  token        String   @unique
  expiresAt    DateTime
  ipAddress    String?
  userAgent    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model Account {
  id                String   @id @default(cuid())
  userId            String
  accountId         String
  providerId        String
  accessToken       String?
  refreshToken      String?
  password          String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("accounts")
}

model Resume {
  id        String          @id @default(cuid())
  userId    String
  title     String
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt

  user      User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  versions  ResumeVersion[]

  @@index([userId])
  @@map("resumes")
}

model ResumeVersion {
  id             String   @id @default(cuid())
  resumeId       String
  label          String   @default("Master")
  jobTitle       String?
  companyName    String?
  jobDescription String?  @db.Text
  content        Json     @db.JsonB
  templateId     String   @default("ats-single")
  isMaster       Boolean  @default(false)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  resume         Resume   @relation(fields: [resumeId], references: [id], onDelete: Cascade)

  @@index([resumeId])
  @@map("resume_versions")
}

model Template {
  id           String  @id @default(cuid())
  name         String
  slug         String  @unique
  description  String?
  layoutConfig Json    @db.JsonB
  isDefault    Boolean @default(false)
  createdAt    DateTime @default(now())

  @@map("templates")
}
```

### JSONB Content Schema

```typescript
interface ResumeContent {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    links: Array<{
      id: string;
      label: string;
      url: string;
    }>;
  };
  sections: Array<{
    id: string;
    type:
      | "experience"
      | "education"
      | "skills"
      | "projects"
      | "certifications"
      | "custom";
    title: string;
    visible: boolean;
    items: SectionItem[];
  }>;
  style: {
    fontFamily: string;
    fontSize: number;
    primaryColor: string;
    lineSpacing: number;
    sectionSpacing: number;
    margins: { top: number; bottom: number; left: number; right: number };
  };
}
```

---

## 6. Security Architecture

| Layer         | Protection                                        |
| ------------- | ------------------------------------------------- |
| Auth          | Better Auth, JWT in httpOnly cookies, CSRF tokens |
| API           | Zod input validation on every endpoint/action     |
| Database      | Prisma parameterized queries (SQL injection safe) |
| Authorization | User ID ownership check on every resource access  |
| Headers       | Security headers (X-Frame-Options, CSP, etc.)     |
| Rate Limiting | Per-IP for auth, per-user for API                 |
| Passwords     | bcrypt hashing via Better Auth                    |
| Secrets       | Environment variables, never in code              |

---

## 7. Performance Strategy

| Area              | Strategy                                         |
| ----------------- | ------------------------------------------------ |
| Editor re-renders | Zustand selectors (subscribe to specific slices) |
| Preview rendering | Debounced 300ms after last editor change         |
| Autosave          | Debounced 2s after last change                   |
| Templates         | Lazy loaded, memoized components                 |
| PDF generation    | In-process via @react-pdf/renderer (~50ms)       |
| Database          | Indexed foreign keys, select only needed fields  |
| Assets            | Self-hosted fonts (no external network calls)    |

---

## 8. Scalability Path

| Stage             | Users  | What Changes                                      |
| ----------------- | ------ | ------------------------------------------------- |
| **1. MVP**        | 0-1k   | Single Vercel server + Neon DB                    |
| **2. Growth**     | 1k-10k | Add Redis (sessions, rate limiting)               |
| **3. Scale**      | 10k+   | Extract PDF export to separate worker service     |
| **4. Enterprise** | 50k+   | Split modules into microservices along boundaries |

> Modular monolith makes each stage an extraction, not a rewrite.

---

## 9. Error Handling Strategy

| Layer          | Approach                                                    |
| -------------- | ----------------------------------------------------------- |
| Client         | Toast notifications for user-facing errors                  |
| Server Actions | Return `{ success: false, error: "message" }` - never throw |
| Route Handlers | Try-catch with standardized error response                  |
| Unexpected     | Global error boundary (React) + Sentry alert                |

---

## 10. Observability

| Tool                      | Purpose                                        |
| ------------------------- | ---------------------------------------------- |
| Structured logging (Pino) | Request/response, errors, performance          |
| Sentry                    | Error tracking, alerting                       |
| `/api/health`             | Uptime check (DB connectivity, service status) |

**Log these events:**

- Auth failures (brute force detection)
- PDF export failures
- API latency > 1s
- Database query errors
- Rate limit hits

---

## 11. Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (dashboard)/       # Protected pages
│   ├── api/               # Route handlers
│   └── layout.tsx
│
├── modules/               # Domain modules
│   ├── auth/
│   ├── resume/
│   ├── version/
│   ├── template/
│   ├── export/
│   └── keyword/
│
├── components/            # Shared UI components
│   ├── ui/               # Base components (Button, Input, etc.)
│   ├── editor/           # Editor components
│   └── templates/        # Resume templates
│
├── store/                 # Zustand stores
│   └── editor.store.ts
│
├── lib/                   # Utilities
│   ├── db.ts             # Prisma client
│   ├── auth.ts           # Better Auth config
│   └── utils.ts
│
├── types/                 # Shared TypeScript types
│   └── resume.ts
│
├── hooks/                 # Custom React hooks
│   └── use-autosave.ts
│
└── actions/               # Server Actions
    ├── resume.actions.ts
    └── version.actions.ts
```

---

## 12. Technology Stack Summary

| Category   | Technology          | Version |
| ---------- | ------------------- | ------- |
| Framework  | Next.js             | 14+     |
| Language   | TypeScript          | 5.x     |
| Styling    | Tailwind CSS        | 4.x     |
| Database   | PostgreSQL (Neon)   | 16      |
| ORM        | Prisma              | 5.x     |
| Auth       | Better Auth         | Latest  |
| State      | Zustand             | 4.x     |
| Forms      | React Hook Form     | 7.x     |
| Validation | Zod                 | 3.x     |
| PDF        | @react-pdf/renderer | 3.x     |
| Icons      | Lucide React        | Latest  |
| Drag/Drop  | dnd-kit             | 6.x     |

---

_Last Updated: February 2026_
