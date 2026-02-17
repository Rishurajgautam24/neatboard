# 09 — Engineering Scope Definition

> What's in, what's out, tech stack lock, and technical risks.

---

## 1. Tech Stack Lock

> These decisions are FINAL. Do not revisit during MVP.

### Frontend

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Framework | **Next.js 16+ (App Router)** | Server Components, Server Actions, Turbopack |
| Language | **TypeScript (strict mode)** | Type safety across stack |
| Styling | **Tailwind CSS v4** | CSS-first config, no config file |
| State | **Zustand** | Lightweight, simple API, middleware |
| Forms | **React Hook Form + Zod** | Validation shared client ↔ server |
| DnD | **dnd-kit** | Accessible, performant, modern |
| Icons | **Lucide React** | Consistent, tree-shakeable |

### Backend

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Runtime | **Next.js Server Actions + Route Handlers** | Single deployment, shared types |
| Validation | **Zod** | Same schemas client + server |
| Auth | **Better Auth** | Self-hosted, TS-native, free |
| Session | **JWT (httpOnly cookies)** | Stateless, SSR-compatible |

### Database

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Engine | **PostgreSQL** | JSONB, strong consistency |
| ORM | **Prisma** | Type-safe, migrations, studio |
| Hosting | **Neon PostgreSQL** | Free tier, serverless |
| IDs | **cuid2** | Collision-safe |
| Content | **JSONB column** | Fast cloning, simple editor |

### Infrastructure

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Deployment | **Railway** (or Render) | Persistent server for Playwright |
| Container | **Docker** | Consistent environments |
| PDF Engine | **Playwright** | Better modern CSS support |
| Package Manager | **pnpm** | Fast, disk-efficient |

---

## 2. MVP Scope: IN

| # | Feature | Scope Notes |
|---|---------|-------------|
| 1 | **Email/Password Auth** | Register, login, logout, session persist |
| 2 | **Master Resume CRUD** | Create, edit, delete, autosave |
| 3 | **Job Version Cloning** | Clone master → new version with job metadata |
| 4 | **Rich Editor** | Per-section editing, reorder (DnD), add/remove |
| 5 | **Autosave** | Debounced 2s, dirty/saved indicator |
| 6 | **Live Preview** | Split view, template-rendered, real-time |
| 7 | **3 Templates** | ATS Single, Modern Two-Col, Compact Pro |
| 8 | **Keyword Highlighting** | JD analysis, match score, missing keywords |
| 9 | **PDF Export** | A4, embedded fonts, page breaks, <5s |
| 10 | **Dashboard** | Resume list, version management, CRUD |
| 11 | **Mobile Responsive** | Dashboard + editor layout adaptation |

---

## 3. MVP Scope: OUT

| Feature | When |
|---------|------|
| Google/GitHub OAuth | Post-MVP |
| AI content generation | Post-MVP |
| Drag canvas editor | V2 |
| Real-time collaboration | V2 |
| Mobile native app | V2+ |
| Cover letter builder | V2+ |
| Dark mode | Post-MVP |
| Redis caching | When needed |
| Background job queues | When PDF becomes bottleneck |
| Analytics dashboard | Post-MVP |
| Team/organization accounts | V2+ |
| Custom domain / portfolio pages | V2+ |

---

## 4. Section Item Types (Editor Scope)

The editor supports these section types with specific item shapes:

| Section Type | Item Fields | MVP? |
|-------------|-------------|------|
| **experience** | role, company, location, startDate, endDate, bullets | ✅ |
| **education** | degree, institution, location, startDate, endDate, gpa, bullets | ✅ |
| **skills** | category, skills[] | ✅ |
| **projects** | name, description, url, techStack, bullets | ✅ |
| **certifications** | name, issuer, date, url | ✅ |
| **custom** | title, content (freeform text) | ✅ |

---

## 5. Technical Risks & Mitigations

| Risk | Severity | Mitigation |
|------|----------|------------|
| **PDF rendering inconsistencies** | High | Build PDF template spike early (Phase 1); test across browsers |
| **Layout overflow across pages** | High | Explicit page-break CSS rules; max content per page |
| **Playwright memory leaks** | Medium | Singleton browser, page pooling, timeout limits |
| **State sync conflicts** | Low | Single-user editing; debounced autosave; no concurrent access |
| **Large resume performance** | Low | Zustand selectors; memoized preview; limit section count |
| **JSONB migration difficulty** | Medium | Version the content schema; add migration utilities if needed |

### Required Spikes (Build Before Full MVP)

1. **PDF rendering + pagination** — Prove HTML → Playwright → A4 PDF works with page breaks
2. **Resume HTML renderer** — Prove React template → static HTML → consistent output
3. **Editor state mutation performance** — Prove Zustand handles rapid updates without lag

---

## 6. Definition of Done

MVP is complete when ALL of these are true:

- [ ] User can register and log in
- [ ] User can create a master resume
- [ ] User can add/edit/reorder/delete sections and items
- [ ] User can create a job-tailored version (cloned from master)
- [ ] Editing version does not affect master
- [ ] Keyword highlighting works (paste JD → see matches)
- [ ] User can switch between 3 templates
- [ ] Preview updates in real-time
- [ ] PDF export generates correct A4 PDF in <5s
- [ ] Autosave works (debounced, indicator shown)
- [ ] Dashboard shows all resumes + versions
- [ ] Data persists across sessions
- [ ] No critical UI bugs
- [ ] Mobile responsive layout works
