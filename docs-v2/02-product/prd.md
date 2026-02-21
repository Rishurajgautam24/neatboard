# Product Requirements Document (PRD)

> Comprehensive product requirements for NeatBoard platform.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. Introduction

### 1.1 Purpose

This document defines the product requirements for NeatBoard, a comprehensive career management platform combining resume building, job discovery, and professional networking through referrals.

### 1.2 Scope

NeatBoard includes the following major features:

- Resume Builder with multiple templates
- Job Board with integrated listings
- Application Tracker with Kanban interface
- Referral Marketplace with payment processing
- Admin Portal for platform management

### 1.3 Target Users

| User Segment   | Description                                   |
| -------------- | --------------------------------------------- |
| Job Seekers    | Professionals actively looking for employment |
| Referrers      | Employees willing to refer candidates         |
| Employers      | Companies seeking quality candidates          |
| Administrators | Platform operators                            |

---

## 2. Functional Requirements

### 2.1 Authentication & User Management

#### FR-001: User Registration

**Priority:** MUST  
**Description:** Users can create accounts using email/password or Google OAuth.

**Acceptance Criteria:**

- Email validation follows RFC 5322 standard
- Password must be minimum 8 characters
- Google OAuth allows sign-in with Google account
- Domain restrictions apply if configured

#### FR-002: User Roles

**Priority:** MUST  
**Description:** Users can have different roles on the platform.

**Acceptance Criteria:**

- CANDIDATE: Can create resumes, browse jobs, apply
- REFERRER: Can receive referral requests
- BOTH: Combined candidate and referrer
- ADMIN: Full platform access

#### FR-003: Session Management

**Priority:** MUST  
**Description:** Secure session handling with HTTP-only cookies.

**Acceptance Criteria:**

- Sessions expire after 30 days of inactivity
- Users can log out and invalidate session
- Protected routes redirect to login

---

### 2.2 Resume Builder

#### FR-010: Create Resume

**Priority:** MUST  
**Description:** Users can create new resumes with a name.

**Acceptance Criteria:**

- User provides resume name
- System creates empty resume structure
- User can set resume as primary

#### FR-011: Edit Resume Sections

**Priority:** MUST  
**Description:** Users can edit all resume sections.

**Acceptance Criteria:**

- Personal Info: Name, email, phone, location, LinkedIn URL
- Summary: Professional summary (rich text)
- Experience: Job title, company, dates, description
- Education: Degree, institution, dates, details
- Skills: List of technical and soft skills
- Projects: Name, description, technologies, link
- Custom: User-defined sections

#### FR-012: Template Selection

**Priority:** MUST  
**Description:** Users can choose from multiple resume templates.

**Acceptance Criteria:**

- 6 templates available
- Templates: ATS Single, Modern Two Column, Compact Pro, Creative Portfolio, Executive Minimal, Tech Modern
- User can switch templates anytime
- Content adapts to template layout

#### FR-013: Live Preview

**Priority:** MUST  
**Description:** Users see real-time preview while editing.

**Acceptance Criteria:**

- Preview updates within 500ms of changes
- Both desktop and mobile views available
- PDF and HTML preview modes

#### FR-014: PDF Export

**Priority:** MUST  
**Description:** Users can export resumes as PDF.

**Acceptance Criteria:**

- PDF generation completes within 5 seconds
- A4 and Letter sizes available
- Professional formatting maintained

#### FR-015: Resume Versioning

**Priority:** SHOULD  
**Description:** Users can create job-specific resume versions.

**Acceptance Criteria:**

- Base resume can be duplicated
- Version tailored for specific job
- Track which version applied to which job

#### FR-016: Keyword Analysis

**Priority:** SHOULD  
**Description:** Analyze resume against job description keywords.

**Acceptance Criteria:**

- Extract keywords from job description
- Compare with resume skills
- Show match percentage
- Suggest improvements

---

### 2.3 Job Board

#### FR-020: Browse Jobs

**Priority:** MUST  
**Description:** Users can browse available job listings.

**Acceptance Criteria:**

- Jobs display in paginated list
- Each job shows: title, company, location, type
- Jobs sorted by posting date (newest first)

#### FR-021: Search & Filter

**Priority:** MUST  
**Description:** Users can search jobs by keyword and filter.

**Acceptance Criteria:**

- Search by job title
- Filter by location type (Remote, Hybrid, Onsite)
- Filter by employment type (Full-time, Part-time, Contract)
- Filter by experience level
- Filter by company

#### FR-022: Job Details

**Priority:** MUST  
**Description:** Users can view full job description.

**Acceptance Criteria:**

- Full description displayed
- Company information shown
- Application URL provided
- Salary range if available

#### FR-023: Save Jobs

**Priority:** MUST  
**Description:** Users can bookmark jobs for later.

**Acceptance Criteria:**

- Save/unsave with single click
- View all saved jobs in dedicated page
- Saved jobs persist across sessions

---

### 2.4 Application Tracker

#### FR-030: Create Application

**Priority:** MUST  
**Description:** Users can track job applications.

**Acceptance Criteria:**

- Select job from saved jobs or enter manually
- Attach resume version
- Set initial stage to "Applied"

#### FR-031: Kanban View

**Priority:** MUST  
**Description:** Applications displayed in Kanban board.

**Acceptance Criteria:**

- Columns: Applied, Phone Screen, Interview, Offer, Rejected, Withdrawn
- Drag and drop between stages
- Visual distinction for each stage

#### FR-032: Application Notes

**Priority:** SHOULD  
**Description:** Users can add notes to applications.

**Acceptance Criteria:**

- Free-form text notes
- Timestamp on notes
- Notes visible in application details

---

### 2.5 Referral System

#### FR-040: Register as Referrer

**Priority:** MUST  
**Description:** Users can register to become referrers.

**Acceptance Criteria:**

- Submit: company, job title, department, LinkedIn
- Set target skills for candidates
- Set experience range
- Set monthly referral limit
- Admin verification required

#### FR-041: Browse Referrers

**Priority:** MUST  
**Description:** Candidates can browse referrer directory.

**Acceptance Criteria:**

- Referrers shown anonymously (job title, company)
- Skills and availability displayed
- Filter by company, skills

#### FR-042: Request Referral

**Priority:** MUST  
**Description:** Candidates can request referral from referrer.

**Acceptance Criteria:**

- Write message to referrer
- Select resume to share
- Pay referral fee (if required)

#### FR-043: Referral Workflow

**Priority:** MUST  
**Description:** Referrers can respond to requests.

**Acceptance Criteria:**

- Accept or decline requests
- If accepting, indicate referral made
- Payment triggered on successful referral

#### FR-044: Payment Processing

**Priority:** MUST  
**Description:** Stripe integration for referral payments.

**Acceptance Criteria:**

- Checkout session created
- Webhook confirms payment
- Payment to referrer on completion

---

### 2.6 Admin Portal

#### FR-050: User Management

**Priority:** MUST  
**Description:** Admins can manage user accounts.

**Acceptance Criteria:**

- View all users
- Suspend/unsuspend users
- Change user roles
- Delete users

#### FR-051: Company Management

**Priority:** MUST  
**Description:** Admins can manage companies.

**Acceptance Criteria:**

- View all companies
- Activate/deactivate companies
- View company details

#### FR-052: Job Management

**Priority:** MUST  
**Description:** Admins can manage job listings.

**Acceptance Criteria:**

- View all jobs
- Activate/deactivate jobs
- Delete inappropriate listings

#### FR-053: Domain Management

**Priority:** SHOULD  
**Description:** Admins can manage allowed email domains.

**Acceptance Criteria:**

- Add new domains
- Enable/disable domains
- Delete domains

#### FR-054: Audit Logging

**Priority:** MUST  
**Description:** All admin actions logged.

**Acceptance Criteria:**

- Log timestamp
- Log admin user
- Log action type
- Log target and details

#### FR-055: Platform Settings

**Priority:** MUST  
**Description:** Admins can configure platform.

**Acceptance Criteria:**

- Platform name
- Support email
- Referral pricing
- Scrape schedule

---

## 3. Non-Functional Requirements

### 3.1 Performance

| NFR     | Requirement        | Target      |
| ------- | ------------------ | ----------- |
| NFR-001 | Page load time     | < 2 seconds |
| NFR-002 | API response (p95) | < 200ms     |
| NFR-003 | PDF generation     | < 5 seconds |
| NFR-004 | Search latency     | < 500ms     |

### 3.2 Scalability

| NFR     | Requirement         | Target   |
| ------- | ------------------- | -------- |
| NFR-005 | Concurrent users    | 10,000   |
| NFR-006 | Jobs in database    | 100,000+ |
| NFR-007 | API requests/minute | 1,000    |

### 3.3 Security

| NFR     | Requirement               |
| ------- | ------------------------- |
| NFR-008 | HTTPS enforced            |
| NFR-009 | Session cookies HTTP-only |
| NFR-010 | CSRF protection           |
| NFR-011 | Input validation          |
| NFR-012 | SQL injection prevention  |

### 3.4 Availability

| NFR     | Requirement         | Target          |
| ------- | ------------------- | --------------- |
| NFR-013 | Uptime              | 99.9%           |
| NFR-014 | Planned maintenance | < 4 hours/month |

### 3.5 Usability

| NFR     | Requirement              |
| ------- | ------------------------ |
| NFR-015 | Mobile responsive        |
| NFR-016 | Keyboard navigation      |
| NFR-017 | Screen reader compatible |

---

## 4. User Stories

### 4.1 Job Seeker

```
As a job seeker,
I want to create a professional resume,
So that I can apply to jobs with confidence.

As a job seeker,
I want to browse jobs from multiple companies,
So that I can find relevant opportunities.

As a job seeker,
I want to track my applications in a Kanban board,
So that I can manage my job search progress.

As a job seeker,
I want to request referrals from employees,
So that I can increase my chances of getting hired.
```

### 4.2 Referrer

```
As a referrer,
I want to create a profile listing my company and skills,
So that candidates can find me.

As a referrer,
I want to receive and review referral requests,
So that I can help qualified candidates.

As a referrer,
I want to get paid for successful referrals,
So that I am rewarded for my effort.
```

### 4.3 Admin

```
As an admin,
I want to manage users and their roles,
So that I can maintain platform integrity.

As an admin,
I want to moderate job listings,
So that only quality jobs are displayed.

As an admin,
I want to audit admin actions,
So that I can ensure accountability.
```

---

## 5. Technical Constraints

### 5.1 Technology Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS
- **Backend:** Next.js API Routes, Server Actions
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Better Auth
- **Payments:** Stripe
- **Email:** Resend

### 5.2 External Dependencies

- Google OAuth for social login
- Greenhouse/Lever APIs for job scraping
- Stripe for payment processing

---

## 6. Out of Scope

The following are explicitly not in scope for this release:

- LinkedIn profile import
- Interview scheduling
- Salary negotiation tools
- Background check integration
- Mobile native applications
- Employer dashboard (basic version only)

---

## 7. Success Metrics

| Metric          | Target  | Timeline  |
| --------------- | ------- | --------- |
| Active Users    | 10,000  | 12 months |
| Jobs Available  | 10,000+ | 6 months  |
| Referrals/month | 500     | 6 months  |
| NPS Score       | 50+     | 12 months |
| Free → Premium  | 5%      | 12 months |

---

## Appendix: Glossary

| Term           | Definition                       |
| -------------- | -------------------------------- |
| ATS            | Applicant Tracking System        |
| Kanban         | Visual project management method |
| Referral       | Introduction from employee to HR |
| Resume Version | Job-specific resume variation    |

---

_Document Version: 2.0 | Last Updated: February 2026_
