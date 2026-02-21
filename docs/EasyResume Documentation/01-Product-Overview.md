# Product Overview

> Complete Product Requirements Document for EasyResume

---

## 1. Product Vision

### Problem Statement

Job seekers applying to multiple positions must:

- Customize their resume for each job application
- Emphasize relevant experience for specific roles
- Match keywords from job descriptions for ATS optimization
- Maintain consistent, professional formatting
- Export quickly without manual formatting

**Gap in Market**: Existing tools focus on resume _creation_, not the _tailoring workflow_.

### Solution

EasyResume enables users to:

1. Create a **master resume** with all experience
2. Generate **job-tailored versions** by cloning the master
3. Analyze **keyword matching** against job descriptions
4. Export professional **PDFs** with consistent formatting

### Primary Success Metric

> **Users create ≥ 2 versions per resume**

This validates that the tailoring workflow is the core value driver.

---

## 2. Target Users

### Persona 1: Active Job Seeker

| Attribute        | Description                                                   |
| ---------------- | ------------------------------------------------------------- |
| **Profile**      | Professional applying to 10-30+ jobs simultaneously           |
| **Goals**        | Fast customization, keyword optimization, professional output |
| **Pain Points**  | Time-consuming tailoring, ATS rejection risk                  |
| **Tech Comfort** | High - comfortable with web tools                             |
| **Key Need**     | Speed and efficiency                                          |

### Persona 2: Student / Early Career

| Attribute        | Description                                       |
| ---------------- | ------------------------------------------------- |
| **Profile**      | Recent graduate, limited work experience          |
| **Goals**        | Structure guidance, easy editing, clean templates |
| **Pain Points**  | Don't know what to include, formatting struggles  |
| **Tech Comfort** | Medium - needs intuitive interface                |
| **Key Need**     | Guidance and simplicity                           |

### Persona 3: Career Changer

| Attribute        | Description                                               |
| ---------------- | --------------------------------------------------------- |
| **Profile**      | Professional transitioning to new industry                |
| **Goals**        | Emphasize transferable skills, different role positioning |
| **Pain Points**  | Experience doesn't match job requirements directly        |
| **Tech Comfort** | Medium-High                                               |
| **Key Need**     | Customization and highlighting                            |

---

## 3. Core User Flow

```
1. Register / Login
2. Create Master Resume (base template)
3. Click "Create Version" for specific job
4. Paste job description
5. System highlights keyword matches + gaps
6. User edits content targeting job requirements
7. User previews with selected template
8. User exports PDF
9. Repeat steps 3-8 for next job
```

---

## 4. MVP Feature Set

### Priority Matrix

| Feature                        | Priority | Status | Effort   |
| ------------------------------ | -------- | ------ | -------- |
| Email/Password Authentication  | P0       | ✅ IN  | 1 day    |
| Master Resume Builder (CRUD)   | P0       | ✅ IN  | 1 day    |
| Job-Tailored Version Cloning   | P0       | ✅ IN  | 1 day    |
| Rich Editor with Autosave      | P0       | ✅ IN  | 2-3 days |
| PDF Export (A4, consistent)    | P0       | ✅ IN  | 1-2 days |
| Keyword Highlighting & Scoring | P1       | ✅ IN  | 1 day    |
| 3+ Resume Templates            | P1       | ✅ IN  | 2 days   |
| Live Preview Panel             | P1       | ✅ IN  | 1 day    |
| Dashboard (list, edit, delete) | P1       | ✅ IN  | 1-2 days |
| Mobile Responsive Layout       | P2       | ✅ IN  | 1-2 days |

### Explicit Non-Goals (MVP)

| Out of Scope                  | Reason                               |
| ----------------------------- | ------------------------------------ |
| AI-powered content generation | Post-MVP, requires ML infrastructure |
| Drag-free canvas editor       | Complex, not needed for MVP          |
| Real-time collaboration       | Enterprise feature                   |
| Mobile native app             | PWA sufficient                       |
| Cover letter builder          | Phase 2                              |
| Google/GitHub OAuth           | Post-MVP                             |
| Dark mode                     | Nice-to-have                         |
| Analytics dashboard           | Post-MVP                             |

---

## 5. User Stories & Acceptance Criteria

### Feature: Authentication

**User Story:**

> As a user, I want to create an account and log in so that my resumes are saved securely.

**Acceptance Criteria:**

- [ ] User can register with name, email, and password
- [ ] Password is hashed (bcrypt via Better Auth)
- [ ] User can log in with email/password
- [ ] JWT session persists across page refresh (httpOnly cookie)
- [ ] Unauthorized access redirects to /login
- [ ] Registration validates email format and password min 8 chars
- [ ] Duplicate email returns clear error message
- [ ] Logout clears session

---

### Feature: Create Master Resume

**User Story:**

> As a user, I want to create a base resume so that I can reuse it for multiple job applications.

**Acceptance Criteria:**

- [ ] User clicks "New Resume" on dashboard
- [ ] User enters resume title
- [ ] System creates resume + master version with empty content template
- [ ] User can add sections (experience, education, skills, projects, certifications, custom)
- [ ] User can edit entries within sections
- [ ] User can reorder sections via drag-and-drop
- [ ] User can hide/show sections (toggle visibility)
- [ ] User can delete sections (with confirmation)
- [ ] Changes autosave after 2s of inactivity
- [ ] Resume persists after page refresh
- [ ] "Saved" indicator visible in toolbar

---

### Feature: Create Job Version

**User Story:**

> As a user, I want to create a job-specific version from my master resume so I can tailor content for each application.

**Acceptance Criteria:**

- [ ] User clicks "Create Version" on a resume
- [ ] User enters job title, company name, and optionally pastes job description
- [ ] System deep-clones master resume content into new version
- [ ] Version label auto-generates as "{Company} — {Job Title}"
- [ ] New version opens in editor immediately
- [ ] Editing the version does NOT modify the master resume
- [ ] Version appears in resume's version list on dashboard

---

### Feature: Edit Version

**User Story:**

> As a user, I want to customize my resume content for a specific job.

**Acceptance Criteria:**

- [ ] User can edit text (name, role, bullets, etc.)
- [ ] User can add or remove bullet points
- [ ] User can add or remove section items
- [ ] User can reorder items within a section (drag-and-drop)
- [ ] User can reorder sections
- [ ] Autosave works (debounced 2s)
- [ ] Preview panel updates in real-time as user types

---

### Feature: Keyword Highlighting

**User Story:**

> As a user, I want to see which keywords from a job description match my resume so I can fill gaps.

**Acceptance Criteria:**

- [ ] User pastes job description text into keyword panel
- [ ] System extracts top keywords (frequency-based, stop words removed)
- [ ] Matched keywords highlighted in the resume preview
- [ ] Missing keywords displayed in a separate list
- [ ] Match score shown as percentage (0-100%)
- [ ] Analysis runs on demand (button click), not auto
- [ ] No external API calls - runs server-side

---

### Feature: Templates

**User Story:**

> As a user, I want my resume to look professional with different layout options.

**Acceptance Criteria:**

- [ ] User can choose from 3+ templates
- [ ] Preview updates immediately when template changes
- [ ] Template selection persists per version
- [ ] Templates render consistently in preview AND PDF export
- [ ] Layout is pixel-consistent across A4 pages
- [ ] User can customize basic styling (font, primary color, spacing)

---

### Feature: Live Preview

**User Story:**

> As a user, I want to see what my resume looks like as I edit it.

**Acceptance Criteria:**

- [ ] Editor on left, preview on right (split view)
- [ ] Preview updates within 300ms of last change (debounced)
- [ ] Preview shows accurate template rendering
- [ ] Preview is scrollable for multi-page resumes
- [ ] Preview shows page break indicators
- [ ] Preview scale/zoom adjustable

---

### Feature: Export PDF

**User Story:**

> As a user, I want to download my tailored resume as a professional PDF.

**Acceptance Criteria:**

- [ ] User clicks "Export PDF" button in toolbar
- [ ] PDF generates in under 5 seconds
- [ ] PDF uses A4 page size (210mm × 297mm)
- [ ] Fonts are embedded and consistent
- [ ] Multi-page resumes have proper page breaks (no cut-off sections)
- [ ] Download filename: `{Name}_{Company}_Resume.pdf`
- [ ] Download starts automatically
- [ ] Loading state shown during generation

---

### Feature: Dashboard

**User Story:**

> As a user, I want to manage all my resumes and versions in one place.

**Acceptance Criteria:**

- [ ] User sees list of all resumes (cards or list view)
- [ ] Each resume shows: title, version count, last updated
- [ ] User can expand to see versions per resume
- [ ] Each version shows: label, company, job title, last updated
- [ ] User can edit (opens editor)
- [ ] User can duplicate a version
- [ ] User can delete a version (cannot delete master)
- [ ] User can delete entire resume (cascades versions)
- [ ] User can create new resume from dashboard
- [ ] Empty state with CTA when no resumes exist

---

## 6. Resume Content Schema

### Data Structure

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
      label: string; // "LinkedIn", "GitHub", "Portfolio"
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
    title: string; // Editable display title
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

### Content Rules

1. Every node has a unique `id` (cuid2)
2. Order defined by array position - no `orderIndex` field
3. No derived data stored - compute on read
4. Section `type` determines item shape
5. Cloning = `structuredClone(content)` + regenerate all IDs

---

## 7. Technical Decisions

### Frontend Stack

| Decision  | Choice                     | Rationale                       |
| --------- | -------------------------- | ------------------------------- |
| Framework | Next.js 14 with App Router | Full-stack, serverless-ready    |
| Language  | TypeScript                 | Type safety, DX                 |
| Styling   | Tailwind CSS               | Rapid development, consistency  |
| State     | Zustand                    | Simple, performant editor state |
| Forms     | React Hook Form            | Structured forms, validation    |
| Drag/Drop | dnd-kit                    | Section/item reordering         |

### Backend Stack

| Decision | Choice                                  | Rationale                       |
| -------- | --------------------------------------- | ------------------------------- |
| API      | Next.js Server Actions + Route Handlers | Single deployment, shared types |
| Database | PostgreSQL (Neon)                       | Free tier, JSONB, migrations    |
| ORM      | Prisma                                  | Type safety, migrations, studio |
| Auth     | Better Auth                             | Modern, JWT sessions, secure    |
| PDF      | @react-pdf/renderer                     | No external browser needed      |

### Key Architecture Decisions

1. **JSONB for Content**: Single column for resume content, not normalized tables
   - Faster iteration
   - Easier cloning
   - Simpler rendering

2. **Modular Monolith**: Single deployment with clean module boundaries
   - Faster development
   - Easier refactoring to microservices later

3. **Stateless Services**: JWT in httpOnly cookies
   - Horizontal scaling ready
   - No server-side session state

---

## 8. Development Phases

| Phase | Name                | Effort   | Key Output                     |
| ----- | ------------------- | -------- | ------------------------------ |
| 0     | Project Setup       | 0.5 day  | Boilerplate, DB, tooling       |
| 1     | Auth + Schema       | 1 day    | Login, register, migrations    |
| 2     | Resume CRUD         | 1 day    | Create/read/update/delete      |
| 3     | Version Cloning     | 1 day    | Clone master → version         |
| 4     | Editor + State      | 2-3 days | Zustand store, forms, autosave |
| 5     | Templates + Preview | 2 days   | Templates, real-time preview   |
| 6     | PDF Export          | 1-2 days | PDF generation                 |
| 7     | Keyword Engine      | 1 day    | JD analysis, match/miss        |
| 8     | Dashboard           | 1-2 days | Resume list, management        |
| 9     | Polish + Responsive | 1-2 days | Mobile layout, UX fixes        |

**Total Estimate**: 12-16 days (single developer)

---

## 9. Success Metrics

| Metric                      | Target            | Measurement       |
| --------------------------- | ----------------- | ----------------- |
| Resumes created per user    | ≥ 1               | Analytics         |
| Versions per resume         | ≥ 2               | Database          |
| PDF export rate             | ≥ 60% of versions | Analytics         |
| Time to first PDF           | < 15 min          | Session analytics |
| 7-day retention             | ≥ 30%             | Cohort analysis   |
| Registration → First resume | 80%               | Funnel            |
| Master → First version      | 60%               | Funnel            |

---

## 10. Future Roadmap

### Phase 2 (Growth)

- AI-powered resume suggestions
- Cover letter builder
- Google/GitHub OAuth
- Additional templates (Creative, Executive, Tech)
- Job match scoring

### Phase 3 (Scale)

- Team collaboration
- Analytics dashboard
- API access
- Premium tier

### Phase 4 (Enterprise)

- SSO integration
- Custom branding
- Bulk operations
- Dedicated support
- SLA guarantees

---

_Last Updated: February 2026_
