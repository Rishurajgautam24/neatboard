# 03 — Information Architecture

> Sitemap, page hierarchy, navigation flows, and user journey mapping.

---

## 1. Sitemap

```
EasyResume
│
├── / (Landing Page — public)
│   ├── Hero + CTA
│   ├── Features overview
│   └── Login / Register links
│
├── /login (Auth — public)
│
├── /register (Auth — public)
│
├── /dashboard (Protected)
│   ├── Resume list
│   ├── [Create Resume] modal
│   └── Per-resume expand → Version list
│       ├── [Create Version] modal
│       ├── Edit → /editor/:versionId
│       ├── Duplicate
│       └── Delete
│
└── /editor/:versionId (Protected)
    ├── Toolbar (template selector, export, save indicator)
    ├── Editor Panel (left)
    │   ├── Personal Info form
    │   ├── Section list (drag-reorderable)
    │   │   ├── Section header (type, title, visible toggle)
    │   │   └── Items (drag-reorderable)
    │   │       ├── Item form fields (role, company, bullets, etc.)
    │   │       └── Add/Remove item
    │   └── Add Section button
    │
    ├── Preview Panel (right)
    │   ├── Template-rendered resume
    │   ├── Page break indicators
    │   └── Zoom controls
    │
    └── Keyword Panel (sidebar/drawer)
        ├── Job Description input
        ├── Analyze button
        ├── Match score
        ├── Matched keywords (highlighted)
        └── Missing keywords list
```

---

## 2. Navigation Structure

### Primary Navigation

| Location | Visible To | Items |
|----------|-----------|-------|
| Landing page header | Public | Logo, Login, Register |
| Dashboard header | Authenticated | Logo, Dashboard (active), User menu (logout) |
| Editor toolbar | Authenticated | ← Back to Dashboard, Template select, Export PDF, Save status |

### Route Protection

| Route | Auth Required | Redirect If |
|-------|---------------|-------------|
| `/` | No | — |
| `/login` | No | → `/dashboard` if already logged in |
| `/register` | No | → `/dashboard` if already logged in |
| `/dashboard` | Yes | → `/login` if not authenticated |
| `/editor/:versionId` | Yes | → `/login` if not authenticated |

---

## 3. User Journeys

### Journey A: First-Time User

```
Landing Page → Register → Dashboard (empty state)
→ Click "Create Resume" → Enter title → Redirected to Editor (master)
→ Fill personal info → Add sections → Add items → Preview updates live
→ Click "Back to Dashboard" → See resume in list
```

### Journey B: Create Job Version

```
Dashboard → Expand resume → Click "Create Version"
→ Enter job title + company + paste JD → Submit
→ Redirected to Editor (new version, pre-filled from master)
→ Edit content for this job → Open keyword panel → Analyze → Fill gaps
→ Change template → Preview → Export PDF → Download
```

### Journey C: Return to Edit

```
Dashboard → Expand resume → Click "Edit" on version
→ Editor opens with saved state → Make changes → Autosave
→ Export PDF or go back
```

### Journey D: Version Management

```
Dashboard → Expand resume → See all versions
→ Duplicate a version → New version appears
→ Delete a version → Confirmation → Removed
→ Cannot delete master version (disabled/grayed)
```

---

## 4. Page Layout Patterns

### Landing Page
```
┌──────────────────────────────────────┐
│  Logo          [Login] [Register]    │
├──────────────────────────────────────┤
│                                      │
│           Hero Section               │
│    "Tailored Resumes, Fast"          │
│         [Get Started Free]           │
│                                      │
├──────────────────────────────────────┤
│   Feature 1  │  Feature 2  │  F3    │
├──────────────────────────────────────┤
│           Footer                     │
└──────────────────────────────────────┘
```

### Dashboard
```
┌──────────────────────────────────────┐
│  Logo    Dashboard         [User ▾]  │
├──────────────────────────────────────┤
│                                      │
│  [+ New Resume]                      │
│                                      │
│  ┌─ Resume Card ──────────────────┐  │
│  │ My Resume      3 versions  ▾   │  │
│  │  ├── Master         [Edit]     │  │
│  │  ├── Google — SWE   [Edit][⋯]  │  │
│  │  └── Meta — FE      [Edit][⋯]  │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌─ Resume Card ──────────────────┐  │
│  │ Design Resume   1 version  ▾   │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

### Editor (Split View)
```
┌──────────────────────────────────────────────────┐
│ ← Dashboard  │  Template: [▾ATS]  │ Export │ ✓   │
├──────────────────────┬───────────────────────────┤
│                      │                           │
│   EDITOR PANEL       │     PREVIEW PANEL         │
│                      │                           │
│   Personal Info      │   ┌─────────────────┐     │
│   ┌──────────────┐   │   │  Jane Smith      │     │
│   │ Name: [____] │   │   │  jane@email.com  │     │
│   │ Email:[____] │   │   │  ────────────── │     │
│   └──────────────┘   │   │  Experience      │     │
│                      │   │  • Built APIs... │     │
│   Experience ⋮ 👁 ×  │   │  • Improved...   │     │
│   ┌──────────────┐   │   │                  │     │
│   │ Role: [____] │   │   │  Education       │     │
│   │ Company:[__] │   │   │  BS CS, Stanford │     │
│   │ • bullet 1   │   │   └─────────────────┘     │
│   │ • bullet 2   │   │                           │
│   │ [+ bullet]   │   │   [Zoom: 80%]             │
│   └──────────────┘   │                           │
│                      │                           │
│   [+ Add Section]    │                           │
├──────────────────────┴───────────────────────────┤
│  Keyword Panel: [Paste JD...] [Analyze] Score:68%│
└──────────────────────────────────────────────────┘
```

---

## 5. Component Hierarchy

```
App
├── LandingPage
│   ├── Header (Logo, AuthLinks)
│   ├── HeroSection
│   ├── FeaturesGrid
│   └── Footer
│
├── AuthLayout
│   ├── LoginPage (LoginForm)
│   └── RegisterPage (RegisterForm)
│
├── DashboardLayout (AuthGuard)
│   └── DashboardPage
│       ├── CreateResumeButton → CreateResumeModal
│       └── ResumeCard (per resume)
│           ├── ResumeHeader (title, version count)
│           └── VersionList
│               ├── VersionRow (label, actions)
│               └── CreateVersionButton → CreateVersionModal
│
└── EditorPage (AuthGuard)
    ├── EditorToolbar
    │   ├── BackButton
    │   ├── TemplateSelector
    │   ├── ExportButton
    │   └── SaveIndicator
    ├── EditorPanel
    │   ├── PersonalInfoEditor
    │   ├── SectionList (DnD context)
    │   │   ├── SectionEditor (per section)
    │   │   │   ├── SectionHeader (title, type, visibility, delete)
    │   │   │   └── ItemList (DnD context)
    │   │   │       └── ItemEditor (per item, type-specific form)
    │   │   └── AddSectionButton
    │   └── StyleEditor (font, color, spacing)
    ├── PreviewPanel
    │   ├── TemplateRenderer (ats-single | modern-two-col | compact-pro)
    │   └── ZoomControls
    └── KeywordPanel
        ├── JobDescriptionInput
        ├── AnalyzeButton
        ├── MatchScore
        ├── MatchedKeywordsList
        └── MissingKeywordsList
```

---

## 6. State Ownership

| State | Owner | Persistence |
|-------|-------|-------------|
| Auth session | Better Auth (cookie) | httpOnly cookie |
| Resume list | Server (fetched on dashboard load) | PostgreSQL |
| Editor content | Zustand store | Autosaved to PostgreSQL |
| Active section/item | Zustand store | Session only (not persisted) |
| Template selection | Zustand store → DB | Per-version in PostgreSQL |
| Keyword results | Local state (useState) | Session only |
| UI state (zoom, panel width) | Local state | Session only |
