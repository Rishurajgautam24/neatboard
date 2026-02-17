# 04 — System Architecture

> Modular monolith. Next.js full-stack. PostgreSQL. Production-ready from day one.

---

## 1. Design Principles

| Principle | Meaning |
|-----------|---------|
| Modular Monolith | Single deployment, clean module boundaries |
| Stateless Services | No server-side session state (JWT in cookies) |
| Separation of Concerns | Presentation → API → Domain → Infrastructure |
| Replaceable Components | Every module has a clear interface boundary |
| Fast Iteration | Ship weekly, refactor later |

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────┐
│                    CLIENT                        │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ Dashboard │  │  Editor  │  │  Preview │      │
│  │   Page    │  │   Page   │  │  Panel   │      │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘      │
│       │              │              │             │
│  ┌────┴──────────────┴──────────────┴──────┐    │
│  │         Zustand Store (Editor State)     │    │
│  └────────────────────┬────────────────────┘    │
└───────────────────────┼─────────────────────────┘
                        │ Server Actions / API
┌───────────────────────┼─────────────────────────┐
│                 NEXT.JS SERVER                    │
│                                                  │
│  ┌────────────────────┴────────────────────┐    │
│  │            API Layer                     │    │
│  │   Route Handlers (PDF, Webhooks)         │    │
│  │   Server Actions (CRUD Mutations)        │    │
│  └────────────────────┬────────────────────┘    │
│                       │                          │
│  ┌────────────────────┴────────────────────┐    │
│  │           Domain Modules                 │    │
│  │                                          │    │
│  │  ┌──────┐ ┌─────────┐ ┌──────────┐     │    │
│  │  │ Auth │ │ Resume  │ │ Version  │     │    │
│  │  └──────┘ └─────────┘ └──────────┘     │    │
│  │  ┌──────────┐ ┌─────────┐ ┌─────────┐  │    │
│  │  │ Template │ │ Export  │ │ Keyword │  │    │
│  │  └──────────┘ └─────────┘ └─────────┘  │    │
│  └────────────────────┬────────────────────┘    │
│                       │                          │
│  ┌────────────────────┴────────────────────┐    │
│  │        Infrastructure Layer              │    │
│  │   Prisma ORM → PostgreSQL (Neon)         │    │
│  │   Playwright (PDF Generation)            │    │
│  └─────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

---

## 3. Module Responsibilities

| Module | Owns | Exposes |
|--------|------|---------|
| **Auth** | Registration, login, session, JWT | `getCurrentUser()`, middleware |
| **Resume** | Resume CRUD, ownership checks | `createResume()`, `getResumes()` |
| **Version** | Version CRUD, master cloning, content storage | `createVersion()`, `cloneFromMaster()` |
| **Template** | Template config, layout definitions | `getTemplates()`, `getTemplateConfig()` |
| **Export** | HTML rendering, Playwright PDF generation | `exportToPDF(versionId)` |
| **Keyword** | Text processing, matching, scoring | `analyzeKeywords(jd, resume)` |

### Module Rules

1. Modules do NOT import from each other — communicate through the API/action layer
2. Each module is self-contained: service, types, validation schemas
3. Database access only through Prisma in the module's service
4. No circular dependencies

---

## 4. Data Flow Patterns

### Resume Editing (Real-time)

```
User Types → Zustand updates → UI re-renders → debounce(2s) → Server Action → Prisma → DB
                                                                                    │
Preview Panel ← Zustand subscribes ← content state                                 │
                                                                                    │
                                markSaved() ← success response ─────────────────────┘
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
  → Render React template to HTML string (ReactDOMServer.renderToStaticMarkup)
  → Inject embedded fonts + styles into HTML
  → Playwright: browser.newPage() → page.setContent(html) → page.pdf({format: 'A4'})
  → Stream PDF response with Content-Disposition header
  → Browser triggers file download
```

### Keyword Analysis

```
User pastes JD → clicks "Analyze"
  → POST /api/keywords/analyze { jobDescription, resumeText }
  → Normalize: lowercase, remove punctuation
  → Tokenize: split into words
  → Filter: remove stop words (English, 150+ words)
  → Count: frequency of each token in JD
  → Compare: JD tokens ∩ Resume tokens
  → Score: (matched / total JD keywords) × 100
  → Return: { matchedKeywords[], missingKeywords[], matchScore }
```

---

## 5. Security Architecture

| Layer | Protection |
|-------|------------|
| Auth | Better Auth, JWT in httpOnly cookies, CSRF tokens |
| API | Zod input validation on every endpoint/action |
| Database | Prisma parameterized queries (SQL injection safe) |
| Authorization | User ID ownership check on every resource access |
| Headers | Security headers (X-Frame-Options, CSP, etc.) |
| Rate Limiting | Per-IP for auth, per-user for API |
| Passwords | bcrypt hashing via Better Auth |
| Secrets | Environment variables, never in code |

---

## 6. Performance Strategy

| Area | Strategy |
|------|----------|
| Editor re-renders | Zustand selectors (subscribe to specific slices) |
| Preview rendering | Debounced 300ms after last editor change |
| Autosave | Debounced 2s after last change |
| Templates | Lazy loaded, memoized components |
| PDF generation | Singleton Playwright browser instance, page pooling |
| Database | Indexed foreign keys, select only needed fields |
| Assets | Self-hosted fonts (no external network calls) |

---

## 7. Scalability Path

| Stage | Users | What Changes |
|-------|-------|-------------|
| **1. MVP** | 0–1k | Single Railway server + Neon DB |
| **2. Growth** | 1k–10k | Add Redis (sessions, rate limiting) |
| **3. Scale** | 10k+ | Extract PDF export to separate worker service |
| **4. Enterprise** | 50k+ | Split modules into microservices along boundaries |

> Modular monolith makes each stage an extraction, not a rewrite.

---

## 8. Error Handling Strategy

| Layer | Approach |
|-------|----------|
| Client | Toast notifications for user-facing errors |
| Server Actions | Return `{ success: false, error: "message" }` — never throw |
| Route Handlers | Try-catch with standardized error response |
| Unexpected | Global error boundary (React) + Sentry alert |

---

## 9. Observability

| Tool | Purpose |
|------|---------|
| Structured logging (Pino) | Request/response, errors, performance |
| Sentry | Error tracking, alerting |
| `/api/health` | Uptime check (DB connectivity, service status) |

**Log these events:**
- Auth failures (brute force detection)
- PDF export failures (Playwright crashes)
- API latency > 1s
- Database query errors
- Rate limit hits
