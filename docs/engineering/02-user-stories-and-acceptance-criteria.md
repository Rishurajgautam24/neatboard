# 02 — User Stories & Acceptance Criteria

> Every feature defined with user stories and testable acceptance criteria.

---

## Feature: Authentication

**User Story:**
As a user, I want to create an account and log in so that my resumes are saved securely.

**Acceptance Criteria:**

- [ ] User can register with name, email, and password
- [ ] Password is hashed (bcrypt via Better Auth)
- [ ] User can log in with email/password
- [ ] JWT session persists across page refresh (httpOnly cookie)
- [ ] Unauthorized access to dashboard/editor returns 401 redirect to `/login`
- [ ] Registration validates email format and password min 8 chars
- [ ] Duplicate email returns clear error message
- [ ] Logout clears session

---

## Feature: Create Master Resume

**User Story:**
As a user, I want to create a base resume so that I can reuse it for multiple job applications.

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

## Feature: Create Job Version

**User Story:**
As a user, I want to create a job-specific version from my master resume so I can tailor content for each application.

**Acceptance Criteria:**

- [ ] User clicks "Create Version" on a resume
- [ ] User enters job title, company name, and optionally pastes job description
- [ ] System deep-clones master resume content into new version
- [ ] Version label auto-generates as "{Company} — {Job Title}"
- [ ] New version opens in editor immediately
- [ ] Editing the version does NOT modify the master resume
- [ ] Version appears in resume's version list on dashboard

---

## Feature: Edit Version

**User Story:**
As a user, I want to customize my resume content for a specific job.

**Acceptance Criteria:**

- [ ] User can edit text (name, role, bullets, etc.)
- [ ] User can add or remove bullet points
- [ ] User can add or remove section items
- [ ] User can reorder items within a section (drag-and-drop)
- [ ] User can reorder sections
- [ ] Autosave works (debounced 2s)
- [ ] Preview panel updates in real-time as user types
- [ ] Undo/redo not required for MVP (but nice-to-have)

---

## Feature: Keyword Highlighting

**User Story:**
As a user, I want to see which keywords from a job description match my resume so I can fill gaps.

**Acceptance Criteria:**

- [ ] User pastes job description text into keyword panel
- [ ] System extracts top keywords (frequency-based, stop words removed)
- [ ] Matched keywords highlighted in the resume preview
- [ ] Missing keywords displayed in a separate "Missing Keywords" list
- [ ] Match score shown as percentage (0–100%)
- [ ] Analysis runs on demand (button click), not auto
- [ ] No external API calls — runs server-side with built-in NLP

---

## Feature: Templates

**User Story:**
As a user, I want my resume to look professional with different layout options.

**Acceptance Criteria:**

- [ ] User can choose from 3 templates: ATS Single Column, Modern Two-Column, Compact Professional
- [ ] Preview updates immediately when template changes
- [ ] Template selection persists per version
- [ ] Templates render consistently in preview AND PDF export
- [ ] Layout is pixel-consistent across A4 pages
- [ ] User can customize basic styling (font, primary color, spacing)

---

## Feature: Live Preview

**User Story:**
As a user, I want to see what my resume looks like as I edit it.

**Acceptance Criteria:**

- [ ] Editor on left, preview on right (split view)
- [ ] Preview updates within 300ms of last change (debounced)
- [ ] Preview shows accurate template rendering
- [ ] Preview is scrollable for multi-page resumes
- [ ] Preview shows page break indicators
- [ ] Preview scale/zoom adjustable

---

## Feature: Export PDF

**User Story:**
As a user, I want to download my tailored resume as a professional PDF.

**Acceptance Criteria:**

- [ ] User clicks "Export PDF" button in toolbar
- [ ] PDF generates in under 5 seconds
- [ ] PDF uses A4 page size (210mm × 297mm)
- [ ] Fonts are embedded and consistent
- [ ] Multi-page resumes have proper page breaks (no cut-off sections)
- [ ] Download filename: `{Name}_{Company}_Resume.pdf`
- [ ] Download starts automatically (browser download)
- [ ] Loading state shown during generation

---

## Feature: Dashboard

**User Story:**
As a user, I want to manage all my resumes and versions in one place.

**Acceptance Criteria:**

- [ ] User sees list of all resumes (cards or list view)
- [ ] Each resume shows: title, version count, last updated
- [ ] User can expand to see versions per resume
- [ ] Each version shows: label, company, job title, last updated
- [ ] User can edit (opens editor)
- [ ] User can duplicate a version
- [ ] User can delete a version (with confirmation, cannot delete master)
- [ ] User can delete entire resume (with confirmation, cascades versions)
- [ ] User can create new resume from dashboard
- [ ] Empty state with CTA when no resumes exist

---

## Feature: Personal Info Section

**User Story:**
As a user, I want to enter my personal details that appear on every resume version.

**Acceptance Criteria:**

- [ ] Fields: name, email, phone, location, summary, links
- [ ] Links support: label + URL pairs (LinkedIn, GitHub, Portfolio, etc.)
- [ ] User can add/remove links dynamically
- [ ] Personal info appears in resume header per template layout
- [ ] Email and phone formatted consistently
