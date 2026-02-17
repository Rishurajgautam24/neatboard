# 01 — Product Requirements

> EasyResume: Job-Tailored Resume Builder

---

## Product Goal

Enable users to create a master resume and generate multiple job-tailored versions quickly with consistent formatting and PDF export.

**Primary success metric:** User creates ≥ 2 versions per resume.

---

## Problem Statement

Users apply to multiple jobs. They need to:

- Customize resume per job posting
- Emphasize relevant experience for each role
- Match keywords from job descriptions
- Maintain consistent, professional formatting
- Export quickly without manual formatting

**Gap in market:** Existing tools focus on resume *creation*, not the *tailoring workflow*.

---

## Personas

### Persona 1: Active Job Seeker

- Applies to 10–30+ jobs simultaneously
- Needs customization per role/company
- Wants fast edits without starting from scratch
- Values professional, ATS-friendly output
- Tech-comfortable but not a designer

### Persona 2: Student / Early Career

- Limited work experience
- Needs structure guidance (what sections, what to write)
- Wants easy drag-and-drop editing
- Needs clean, simple templates
- Price-sensitive (free tier matters)

---

## Core User Flow

```
1. Register / Login
2. Create master resume (base template)
3. Click "Create Version" for a specific job
4. Paste job description
5. System highlights keyword matches + gaps
6. User edits content targeting job requirements
7. User previews with selected template
8. User exports PDF
9. Repeat steps 3–8 for next job
```

---

## MVP Feature Set

| # | Feature | Priority | Status |
|---|---------|----------|--------|
| 1 | Email/Password Authentication | P0 | ✅ IN |
| 2 | Master Resume Builder (CRUD) | P0 | ✅ IN |
| 3 | Job-Tailored Version Cloning | P0 | ✅ IN |
| 4 | Rich Editor with Autosave | P0 | ✅ IN |
| 5 | Keyword Highlighting & Scoring | P1 | ✅ IN |
| 6 | 3 Resume Templates | P1 | ✅ IN |
| 7 | Live Preview Panel | P1 | ✅ IN |
| 8 | PDF Export (A4, consistent) | P0 | ✅ IN |
| 9 | Dashboard (list, edit, delete, duplicate) | P1 | ✅ IN |
| 10 | Mobile Responsive Layout | P2 | ✅ IN |

---

## Explicit Non-Goals (MVP)

- ❌ AI-powered content generation
- ❌ Drag-free canvas editor
- ❌ Real-time collaboration
- ❌ Mobile native app
- ❌ Cover letter builder
- ❌ Google/GitHub OAuth (post-MVP)
- ❌ Dark mode (post-MVP)
- ❌ Analytics/insights dashboard

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Resumes created per user | ≥ 1 |
| Versions per resume | ≥ 2 |
| PDF export rate | ≥ 60% of versions |
| Time to first PDF export | < 15 min |
| 7-day retention | ≥ 30% |

---

## Future Enhancements (Post-MVP)

- AI-powered resume tailoring suggestions
- Job match scoring (resume vs JD fit %)
- Drag-and-drop canvas editor
- Cover letter generator
- Recruiter analytics & portfolio pages
- Team/organization accounts
