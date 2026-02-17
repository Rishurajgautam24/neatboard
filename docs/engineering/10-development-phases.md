# 10 — Development Phases

> Ordered to minimize refactor risk. Dependencies flow downward. No phase skipping.

---

## Phase Overview

| Phase | Name | Depends On | Estimated Effort | Key Output |
|-------|------|-----------|-----------------|------------|
| 0 | **Project Setup** | — | 0.5 day | Boilerplate, DB, tooling |
| 1 | **Auth + Schema** | Phase 0 | 1 day | Login, register, migrations |
| 2 | **Resume CRUD** | Phase 1 | 1 day | Create/read/update/delete resumes |
| 3 | **Version Cloning** | Phase 2 | 1 day | Clone master → version |
| 4 | **Editor + State** | Phase 3 | 2–3 days | Zustand store, form editing, autosave |
| 5 | **Templates + Preview** | Phase 4 | 2 days | 3 templates, real-time preview |
| 6 | **PDF Export** | Phase 5 | 1–2 days | Playwright → A4 PDF |
| 7 | **Keyword Engine** | Phase 4 | 1 day | JD analysis, match/miss |
| 8 | **Dashboard** | Phase 2 | 1–2 days | Resume list, version management |
| 9 | **Polish + Responsive** | All above | 1–2 days | Mobile layout, UX fixes |

**Total estimate:** 12–16 days (single developer)

---

## Phase 0: Project Setup

**Goal:** Working dev environment with tooling.

- [ ] Initialize Next.js project (`pnpm create next-app`)
- [ ] Configure TypeScript strict mode
- [ ] Set up Tailwind CSS v4 (globals.css with @theme)
- [ ] Set up Docker Compose for local PostgreSQL
- [ ] Initialize Prisma and connect to DB
- [ ] Set up ESLint + Prettier
- [ ] Create `.env.example` with all required variables
- [ ] Create basic folder structure (modules, components, lib, types, actions, store, hooks)
- [ ] Install core dependencies (zustand, zod, react-hook-form, dnd-kit, lucide-react)

**Verify:** `pnpm dev` starts, DB connects, no errors.

---

## Phase 1: Authentication + Schema

**Goal:** Users can register and log in. Database schema deployed.

- [ ] Write Prisma schema (all models from doc 05)
- [ ] Run initial migration (`prisma migrate dev`)
- [ ] Install and configure Better Auth
- [ ] Create auth middleware (route protection)
- [ ] Build `/login` page + form
- [ ] Build `/register` page + form
- [ ] Implement session persistence (JWT cookie)
- [ ] Add auth guard to `(dashboard)` layout
- [ ] Redirect logic: logged in → dashboard, logged out → login
- [ ] Seed template data (`prisma db seed`)

**Verify:** Register → login → see protected dashboard → refresh → still logged in.

---

## Phase 2: Resume CRUD

**Goal:** Users create, view, edit, and delete resumes.

- [ ] Create `resume.service.ts` (create, getAll, getById, update, delete)
- [ ] Create `resume.schema.ts` (Zod validation)
- [ ] Create Server Actions (`resume.actions.ts`)
- [ ] Build dashboard page (basic resume list)
- [ ] Build "Create Resume" modal (title input)
- [ ] Auto-create master version with empty content on resume creation
- [ ] Implement update resume title
- [ ] Implement delete resume (with confirmation)
- [ ] Ownership check: users see only their own resumes

**Verify:** Create resume → appears in list → edit title → delete → gone.

---

## Phase 3: Version Cloning

**Goal:** Users create job-tailored versions by cloning master.

- [ ] Create `version.service.ts` (create, getById, update, delete, clone, duplicate)
- [ ] Implement deep clone logic (structuredClone + new IDs for all nodes)
- [ ] Create Server Actions (`version.actions.ts`)
- [ ] Build "Create Version" modal (job title, company, JD textarea)
- [ ] Show version list per resume on dashboard
- [ ] Implement duplicate version
- [ ] Implement delete version (cannot delete master)
- [ ] Auto-label: "{Company} — {Job Title}"

**Verify:** Create version → content matches master → edit version → master unchanged.

---

## Phase 4: Editor + State Management

**Goal:** Full editing experience with autosave. This is the most complex phase.

- [ ] Create Zustand editor store (`editor.store.ts`)
- [ ] Implement all store actions (updatePersonal, addSection, updateItem, reorder, etc.)
- [ ] Build editor page layout (`/editor/[versionId]`)
- [ ] Build `personal-editor.tsx` (name, email, phone, location, summary, links)
- [ ] Build `section-editor.tsx` (section header, visibility toggle, delete)
- [ ] Build `item-editor.tsx` (type-specific forms: experience, education, skills, etc.)
- [ ] Build "Add Section" button with type selector
- [ ] Implement drag-and-drop reordering (sections + items within sections)
- [ ] Build `use-autosave.ts` hook (debounced 2s → PUT version content)
- [ ] Build `save-indicator.tsx` (Saving... / Saved)
- [ ] Hydrate Zustand from server on page load
- [ ] Build `style-editor.tsx` (font, color, spacing controls)

**Verify:** Open editor → edit all field types → reorder → autosave fires → refresh → data persisted.

---

## Phase 5: Templates + Live Preview

**Goal:** 3 working templates with real-time preview.

- [ ] Build `template-wrapper.tsx` (dynamic template loader)
- [ ] Build `ats-single.tsx` (single column ATS template)
- [ ] Build `modern-two-col.tsx` (two-column modern template)
- [ ] Build `compact-pro.tsx` (compact professional template)
- [ ] Build `preview-panel.tsx` (subscribe to Zustand → render template)
- [ ] Implement debounced preview rendering (300ms)
- [ ] Build template selector in toolbar
- [ ] Persist template selection per version
- [ ] Add page break indicators
- [ ] Add zoom controls

**Verify:** Switch templates → preview updates → edit content → preview re-renders → correct layout.

---

## Phase 6: PDF Export

**Goal:** Download resume as professional A4 PDF.

- [ ] Install Playwright (`pnpm add playwright`)
- [ ] Create `export.service.ts` (singleton browser, page pool)
- [ ] Create `export.renderer.ts` (React template → static HTML string)
- [ ] Embed fonts into HTML (base64 or hosted URL)
- [ ] Build API route handler (`/api/export/[versionId]`)
- [ ] Implement A4 page sizing (210mm × 297mm)
- [ ] Handle page breaks (CSS `break-inside: avoid`)
- [ ] Stream PDF response with correct headers
- [ ] Build export button in toolbar
- [ ] Add loading state during generation
- [ ] Set filename: `{Name}_{Company}_Resume.pdf`

**Verify:** Click export → PDF downloads in <5s → fonts correct → A4 size → page breaks proper.

---

## Phase 7: Keyword Engine

**Goal:** Analyze JD keywords against resume content.

- [ ] Create `keyword.service.ts` (full pipeline from doc 08)
- [ ] Create `keyword.stopwords.ts` (stop word list)
- [ ] Build API route handler (`/api/keywords/analyze`)
- [ ] Build `keyword-panel.tsx` (JD textarea, analyze button)
- [ ] Display match score (0–100%)
- [ ] Display matched keywords with importance badges
- [ ] Display missing keywords list
- [ ] Flatten resume content for comparison

**Verify:** Paste JD → click Analyze → see matched/missing keywords → score makes sense.

---

## Phase 8: Dashboard Polish

**Goal:** Complete resume/version management UI.

- [ ] Polish resume card design (title, version count, last updated)
- [ ] Expandable version list per resume
- [ ] Version row: label, company, last updated, action buttons
- [ ] Actions: Edit, Duplicate, Delete, Export
- [ ] Empty state with CTA ("Create your first resume")
- [ ] Confirmation dialogs for destructive actions
- [ ] Toast notifications for success/error
- [ ] Loading skeletons for data fetching

**Verify:** Full CRUD flow works smoothly → no UI glitches → empty state shows → toasts appear.

---

## Phase 9: Polish + Responsive

**Goal:** Mobile-friendly, polished UX.

- [ ] Responsive dashboard (cards stack on mobile)
- [ ] Responsive editor (stack panels on mobile, toggle between editor/preview)
- [ ] Touch-friendly controls (larger tap targets)
- [ ] Landing page design and content
- [ ] Error boundaries (global + per-section)
- [ ] 404 page
- [ ] Loading states throughout
- [ ] Final UX pass: spacing, alignment, consistency
- [ ] Performance review: Lighthouse score > 80
- [ ] Security review: headers, rate limiting, input validation

**Verify:** Test on mobile viewport → all features usable → Lighthouse > 80 → no console errors.

---

## Parallelization Opportunities

| Can Run in Parallel | Because |
|---------------------|---------|
| Phase 7 (Keywords) + Phase 5 (Templates) | Independent modules, no file overlap |
| Phase 8 (Dashboard) + Phase 6 (PDF) | Different pages, different modules |
| Phase 7 (Keywords) + Phase 6 (PDF) | Independent modules |

| Must Be Sequential | Because |
|--------------------|---------|
| Phase 0 → 1 → 2 → 3 → 4 | Each builds on previous |
| Phase 4 → 5 | Preview depends on editor state |
| Phase 5 → 6 | PDF uses same template renderers |
