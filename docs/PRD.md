Perfect. Then we do this the way engineers like. Concrete. Decidable. Build ready. ⚡

You already have:

* MVP Technical Doc
* System Design

What you need now before coding:

1. PRD with user stories and acceptance criteria
2. Technical decision lock
3. API contracts
4. Data contracts for editor state
5. Task breakdown with build order

Below is exactly that.

---

# 1. Product Requirements Document (PRD)

## 1.1 Product Goal

Enable users to create a master resume and generate multiple job tailored versions quickly with consistent formatting and PDF export.

Primary success metric:

User creates ≥ 2 versions per resume.

---

## 1.2 Personas

### Persona 1: Job Seeker

* Applies to multiple jobs
* Needs customization per role
* Wants fast edits
* Wants professional output

### Persona 2: Student / Early Career

* Limited experience
* Needs easy editing
* Needs structure guidance

---

## 1.3 Core User Flow

1. User creates account
2. User creates master resume
3. User creates job version
4. User pastes job description
5. System highlights keywords
6. User edits content
7. User exports PDF

---

# 2. User Stories and Acceptance Criteria

## Feature: Authentication

User Story:

As a user, I want to create an account so that my resumes are saved.

Acceptance Criteria:

* User can register with email and password
* Password is hashed
* User can login
* Session persists across refresh
* Unauthorized access blocked

---

## Feature: Create Master Resume

User Story:

As a user, I want to create a base resume so that I can reuse it for multiple jobs.

Acceptance Criteria:

* User can add sections
* User can edit entries
* User can reorder sections
* User can delete sections
* Changes autosave
* Resume persists after refresh

---

## Feature: Create Job Version

User Story:

As a user, I want to create a job specific version from my master resume.

Acceptance Criteria:

* User clicks create version
* System clones master resume
* User enters job title and company
* Version stored separately
* Editing version does not modify master

---

## Feature: Edit Version

User Story:

As a user, I want to customize content for a job.

Acceptance Criteria:

* User edits bullets
* User adds or removes entries
* User reorders entries
* Autosave works
* Preview updates in real time

---

## Feature: Keyword Highlighting

User Story:

As a user, I want to see which keywords from job description match my resume.

Acceptance Criteria:

* User pastes job description
* System extracts keywords
* Matching words highlighted in resume
* Missing keywords displayed in list

---

## Feature: Templates

User Story:

As a user, I want my resume to look professional.

Acceptance Criteria:

* User selects template
* Preview updates
* Template persists per version
* Layout consistent across pages

---

## Feature: Export PDF

User Story:

As a user, I want to download resume.

Acceptance Criteria:

* Export generates PDF
* Multi page works
* Fonts consistent
* Download starts automatically
* Export under 5 seconds

---

## Feature: Dashboard

User Story:

As a user, I want to manage resumes.

Acceptance Criteria:

* User sees list of resumes
* User sees versions per resume
* User can edit
* User can delete
* User can duplicate version

---

# 3. Technical Decision Lock

These decisions prevent future rewrites.

## Frontend

* Next.js 14 with App Router
* TypeScript
* Tailwind CSS
* Zustand for editor state
* React Hook Form for structured forms
* dnd-kit for reorder interactions

Reason:

Low complexity. High flexibility.

---

## Backend

Single Next.js backend with route handlers.

No separate server initially.

Reason:

Simpler deployment. Shared types.

---

## Database

PostgreSQL with Prisma ORM.

Reason:

Migrations. Type safety. JSON support.

---

## Authentication

NextAuth with credentials provider.

JWT session.

Reason:

Fast implementation. Secure enough.

---

## Editor Data Model

Single JSON document per version.

Do NOT normalize sections into multiple tables.

Structure:

resumeVersion.content JSONB

Reason:

* Faster iteration
* Easier cloning
* Easier rendering
* Less joins

Relational only for metadata.

---

## PDF Rendering

Playwright preferred over Puppeteer.

Reason:

Better modern support.

Architecture:

Server route generates HTML → Playwright → PDF.

---

## Keyword Engine

Simple NLP:

* lowercase
* remove stop words
* frequency count
* unique tokens

No external NLP service.

---

## Local Development

Docker Compose:

* app
* postgres

Optional:

* pgadmin

---

# 4. Data Contracts (Critical for Editor)

This prevents frontend chaos.

## ResumeVersion Content Schema

Example:

```
{
  "personal": {
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "links": []
  },
  "sections": [
    {
      "id": "uuid",
      "type": "experience",
      "title": "Experience",
      "visible": true,
      "items": [
        {
          "id": "uuid",
          "role": "",
          "company": "",
          "start": "",
          "end": "",
          "bullets": []
        }
      ]
    }
  ],
  "templateId": "template_1",
  "style": {
    "font": "inter",
    "primaryColor": "#000"
  }
}
```

Rules:

* Every node has id
* Order defined by array order
* No derived data stored

---

# 5. API Contracts

## Create Resume

POST /api/resumes

Request:

```
{
  "title": "My Resume"
}
```

---

## Create Version

POST /api/versions

```
{
  "resumeId": "",
  "jobTitle": "",
  "companyName": "",
  "jobDescription": ""
}
```

---

## Update Version

PUT /api/versions/:id

```
{
  "content": {}
}
```

---

## Export

POST /api/export/:versionId

Response:

PDF stream

---

## Keyword Analysis

POST /api/keywords

```
{
  "jobDescription": "",
  "resumeText": ""
}
```

---

# 6. Editor Architecture Decision

Important.

Use:

Single source of truth state in Zustand.

Pattern:

Editor State → Preview Renderer → Autosave Sync

Avoid:

* Multiple nested states
* Local component state duplication
* Two way binding chaos

Autosave:

Debounced API mutation.

---

# 7. Development Order (Important)

Do not build UI first randomly.

Correct order:

1. Database schema
2. Auth
3. Resume CRUD APIs
4. Version cloning logic
5. Editor state model
6. Basic editor UI
7. Template renderer
8. PDF export
9. Keyword highlighting
10. Dashboard polish

This order reduces refactor risk.

---

# 8. Technical Risks to Solve First

Build spikes for:

1. PDF rendering pagination
2. Resume HTML renderer
3. Editor state mutation performance

Everything else is CRUD.

---

# 9. Suggested Folder Structure

```
/app
  /api
  /editor
  /dashboard

/modules
  /resume
  /version
  /export
  /keyword
  /auth

/lib
  /db
  /utils
  /types
```

Keep modules isolated.

---

# 10. Definition of Done

MVP complete when:

* User creates master resume
* User creates version
* User edits version
* Keyword highlighting works
* PDF export works
* Data persists reliably
* No major UI bugs

