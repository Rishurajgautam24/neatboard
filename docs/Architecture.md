# Architecture

> Modular monolith. Next.js full-stack. PostgreSQL. Production-ready from day one.

---

## 1. Design Principles

- **Modular Monolith**: Single deployment, clean module boundaries
- **Stateless Services**: No server-side session state (JWT)
- **Separation of Concerns**: Presentation → API → Domain → Infrastructure
- **Replaceable Components**: Every module has a clear interface boundary
- **Fast Iteration**: Ship weekly, refactor later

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
| **Auth** | User registration, login, session, JWT | `getCurrentUser()`, middleware |
| **Resume** | Resume CRUD, ownership checks | `createResume()`, `getResumes()` |
| **Version** | Version CRUD, master cloning, content storage | `createVersion()`, `cloneFromMaster()` |
| **Template** | Template config, layout definitions | `getTemplates()`, `getTemplateConfig()` |
| **Export** | HTML rendering, Playwright PDF | `exportToPDF(versionId)` |
| **Keyword** | Text processing, matching, scoring | `analyzeKeywords(jd, resume)` |

### Module Rules

1. Modules do NOT call each other directly — use the API/action layer
2. Each module has its own service file, types, and validation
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
    → Deep clone JSON
    → Insert new ResumeVersion row with cloned content
    → Return new version ID
    → Redirect to editor with new version
```

### PDF Export

```
User clicks "Export PDF"
    → POST /api/export/:versionId
    → Fetch version content + template config
    → Render React template to HTML string (ReactDOMServer)
    → Inject fonts + styles
    → Playwright: page.setContent(html) → page.pdf({format: 'A4'})
    → Stream PDF response
    → Browser downloads file
```

### Keyword Analysis

```
User pastes Job Description
    → POST /api/keywords/analyze
    → Normalize: lowercase, remove punctuation
    → Tokenize: split into words
    → Filter: remove stop words
    → Count: frequency of each token
    → Compare: JD tokens ∩ Resume tokens
    → Return: matched[], missing[], score
```

---

## 5. State Management

### Client State (Zustand)

- Resume content (editing buffer)
- Active section/item selection
- Preview scale
- Dirty/saved status

### Server State (Database)

- Source of truth for all persisted data
- Content synced via autosave

### No Intermediate State

- No Redux, no React Query cache for editor
- Zustand IS the editor state
- Autosave pushes to server periodically
- On page load, fetch from server → hydrate Zustand

---

## 6. Security Architecture

| Layer | Protection |
|-------|------------|
| Auth | Better Auth, JWT in httpOnly cookies, CSRF tokens |
| API | Zod input validation on every endpoint |
| Database | Prisma parameterized queries (no SQL injection) |
| Authorization | User ID check on every resource access |
| Headers | Helmet security headers |
| Rate Limiting | Per-IP for auth, per-user for API |
| Passwords | bcrypt hashing via Better Auth |

---

## 7. Performance Strategy

| Area | Strategy |
|------|----------|
| Editor | Zustand selectors (no unnecessary re-renders) |
| Preview | Debounced re-render (300ms after last change) |
| Autosave | Debounced API call (2s after last change) |
| Templates | Lazy loaded, memoized rendering |
| PDF Export | Singleton Playwright browser, pooled pages |
| DB Queries | Indexed foreign keys, select only needed fields |

---

## 8. Scalability Path

| Stage | When | What |
|-------|------|------|
| **1. MVP** | 0–1k users | Single server + Neon DB |
| **2. Growth** | 1k–10k | Add Redis for sessions + rate limiting |
| **3. Scale** | 10k+ | Extract PDF export to worker service |
| **4. Enterprise** | 50k+ | Split into microservices along module boundaries |

Modular monolith makes each stage a simple extraction, not a rewrite.

---

## 9. Observability

| Tool | Purpose |
|------|---------|
| **Structured Logging** (Pino) | Request/response logging, errors |
| **Sentry** | Error tracking, performance monitoring |
| **Health Check** (`/api/health`) | Uptime monitoring |

Log these events:
- Auth failures
- Export failures
- API latency > 1s
- Database errors
- Rate limit hits
