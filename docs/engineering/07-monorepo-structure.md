# 07 — Monorepo Structure

> Next.js App Router with modular domain organization. Single deployable unit.

---

## Directory Layout

```
EasyResume/
├── prisma/
│   ├── schema.prisma                  # Database schema (single source of truth)
│   ├── seed.ts                        # Seed templates + test data
│   └── migrations/                    # Auto-generated migration files
│
├── src/
│   ├── app/                           # Next.js App Router (pages + API)
│   │   ├── layout.tsx                 # Root layout (metadata, fonts, providers)
│   │   ├── page.tsx                   # Landing page (public)
│   │   ├── globals.css                # Tailwind v4 config (@theme, design tokens)
│   │   │
│   │   ├── (auth)/                    # Route group: public auth pages
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── layout.tsx             # Centered card layout
│   │   │
│   │   ├── (dashboard)/               # Route group: protected pages
│   │   │   ├── dashboard/page.tsx     # Resume list + version management
│   │   │   ├── editor/
│   │   │   │   └── [versionId]/
│   │   │   │       └── page.tsx       # Editor + preview split view
│   │   │   └── layout.tsx             # Dashboard shell (nav, auth guard)
│   │   │
│   │   └── api/                       # Route Handlers (streaming + external)
│   │       ├── auth/[...all]/route.ts # Better Auth catch-all
│   │       ├── export/[versionId]/route.ts
│   │       ├── keywords/analyze/route.ts
│   │       ├── templates/route.ts
│   │       └── health/route.ts
│   │
│   ├── modules/                       # Domain modules (business logic)
│   │   ├── auth/
│   │   │   ├── auth.config.ts         # Better Auth setup
│   │   │   ├── auth.client.ts         # Client-side auth helpers
│   │   │   └── auth.middleware.ts     # Route protection middleware
│   │   │
│   │   ├── resume/
│   │   │   ├── resume.service.ts      # CRUD operations
│   │   │   ├── resume.schema.ts       # Zod validation schemas
│   │   │   └── resume.types.ts
│   │   │
│   │   ├── version/
│   │   │   ├── version.service.ts     # CRUD + cloning logic
│   │   │   ├── version.schema.ts
│   │   │   └── version.types.ts
│   │   │
│   │   ├── export/
│   │   │   ├── export.service.ts      # Playwright PDF generation
│   │   │   ├── export.renderer.ts     # HTML template → string
│   │   │   └── export.types.ts
│   │   │
│   │   ├── keyword/
│   │   │   ├── keyword.service.ts     # Text processing + matching
│   │   │   ├── keyword.stopwords.ts   # Stop word list
│   │   │   └── keyword.types.ts
│   │   │
│   │   └── template/
│   │       ├── template.service.ts
│   │       └── template.types.ts
│   │
│   ├── components/                    # React components
│   │   ├── ui/                        # Reusable primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── dropdown.tsx
│   │   │   ├── loading.tsx
│   │   │   └── confirm-dialog.tsx
│   │   │
│   │   ├── editor/                    # Editor-specific
│   │   │   ├── editor-panel.tsx       # Left panel container
│   │   │   ├── preview-panel.tsx      # Right panel container
│   │   │   ├── personal-editor.tsx    # Personal info form
│   │   │   ├── section-editor.tsx     # Section header + item list
│   │   │   ├── item-editor.tsx        # Type-specific item form
│   │   │   ├── keyword-panel.tsx      # JD input + analysis results
│   │   │   ├── toolbar.tsx            # Top bar (template, export, save)
│   │   │   ├── style-editor.tsx       # Font, color, spacing controls
│   │   │   └── save-indicator.tsx     # Saving / Saved status
│   │   │
│   │   ├── templates/                 # Resume template renderers
│   │   │   ├── ats-single.tsx         # Single column ATS
│   │   │   ├── modern-two-col.tsx     # Modern two-column
│   │   │   ├── compact-pro.tsx        # Compact professional
│   │   │   └── template-wrapper.tsx   # Dynamic template loader
│   │   │
│   │   ├── dashboard/                 # Dashboard-specific
│   │   │   ├── resume-card.tsx
│   │   │   ├── version-list.tsx
│   │   │   ├── create-resume-modal.tsx
│   │   │   ├── create-version-modal.tsx
│   │   │   └── empty-state.tsx
│   │   │
│   │   └── landing/                   # Landing page sections
│   │       ├── hero.tsx
│   │       ├── features.tsx
│   │       └── footer.tsx
│   │
│   ├── actions/                       # Server Actions (mutations)
│   │   ├── resume.actions.ts
│   │   ├── version.actions.ts
│   │   └── auth.actions.ts
│   │
│   ├── store/                         # Client state (Zustand)
│   │   └── editor.store.ts
│   │
│   ├── hooks/                         # Custom React hooks
│   │   ├── use-autosave.ts
│   │   ├── use-debounce.ts
│   │   ├── use-keyword-analysis.ts
│   │   └── use-auth.ts
│   │
│   ├── lib/                           # Shared utilities
│   │   ├── db.ts                      # Prisma singleton
│   │   ├── utils.ts                   # cn(), formatDate(), etc.
│   │   ├── dal.ts                     # Data Access Layer (server-only)
│   │   ├── constants.ts               # App-wide constants
│   │   └── id.ts                      # cuid2 ID generator wrapper
│   │
│   └── types/                         # Global TypeScript types
│       ├── resume.ts                  # ResumeContent, Section, Item
│       ├── api.ts                     # ActionResult, API responses
│       └── editor.ts                  # Editor state types
│
├── public/
│   ├── fonts/                         # Self-hosted fonts (Inter, etc.)
│   └── og-image.png
│
├── docs/                              # Documentation (you are here)
│
├── .env.example                       # Environment variable template
├── .env.local                         # Local secrets (gitignored)
├── docker-compose.yml                 # Local dev: PostgreSQL
├── Dockerfile                         # Production container
├── next.config.ts
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

---

## Key Conventions

| Convention | Rule |
|-----------|------|
| **Route Groups** | `(auth)` and `(dashboard)` for layout separation |
| **Modules** | Self-contained business logic per domain |
| **Components** | Grouped by feature (`editor/`, `dashboard/`, `templates/`), shared in `ui/` |
| **Server Actions** | Dedicated `actions/` folder, not co-located with pages |
| **Store** | Single Zustand store for the editor |
| **Types** | Global in `types/`, module-specific co-located |
| **Naming** | kebab-case files, PascalCase components, camelCase functions |

---

## File Organization Rules

1. **No business logic in `app/` pages** — pages only compose components + call actions
2. **No database imports in components** — only through modules or actions
3. **No cross-module imports** — modules communicate through actions/API
4. **Components never import from `modules/`** — use hooks or actions as bridge
5. **`lib/` contains only pure utilities** — no domain logic
