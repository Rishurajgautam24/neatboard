# Job Board Feature Specification

> Detailed specification for the Job Board feature.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. Overview

The Job Board provides a centralized platform for browsing job listings from integrated companies. Jobs are automatically scraped from company career pages and integrated ATS systems.

---

## 2. User Experience

### 2.1 Job Listing Page

```
┌─────────────────────────────────────────────────────────────┐
│  Find Your Next Job                              [Search]  │
├─────────────────────────────────────────────────────────────┤
│  FILTERS                                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │ Remote    ▼ │ │ Full-time ▼ │ │ Experience ▼│          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Senior Software Engineer                             │   │
│  │ Google • San Francisco, CA • Remote                 │   │
│  │ $150k - $200k • Full-time                         │   │
│  │ [Save] [Apply]                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Product Designer                                     │   │
│  │ Figma • New York, NY • Hybrid                      │   │
│  │ $120k - $160k • Full-time                          │   │
│  │ [Save] [Apply]                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ...                                                       │
│                                                             │
│  Showing 1-20 of 1,340 jobs                    [< Prev]  │
│  [Next >]                                                  │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Job Details Page

```
┌─────────────────────────────────────────────────────────────┐
│  [← Back]                                                   │
├─────────────────────────────────────────────────────────────┤
│  Senior Software Engineer                    [Save] [Apply] │
│                                                             │
│  Google                                                     │
│  📍 San Francisco, CA (Remote available)                   │
│  💰 $150,000 - $200,000                                   │
│  📋 Full-time                                              │
│  🏢 Mid-Senior Level                                       │
│  📅 Posted 2 days ago                                      │
├─────────────────────────────────────────────────────────────┤
│  About the Role                                             │
│  ──────────────────────────────────────────────            │
│  We're looking for a Senior Software Engineer to join our   │
│  team and help build products that millions of people use  │
│  every day...                                              │
│                                                             │
│  Responsibilities                                           │
│  ──────────────────────────────────────────────            │
│  • Design and implement scalable systems                     │
│  • Mentor junior engineers                                  │
│  • Collaborate with product and design teams                │
│                                                             │
│  Requirements                                               │
│  ──────────────────────────────────────────────            │
│  • 5+ years of software development experience            │
│  • Strong proficiency in Python, Go, or Java             │
│  • Experience with distributed systems                      │
│                                                             │
│  [Apply Now]                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Features

### 3.1 Job Search

| Feature          | Description                                |
| ---------------- | ------------------------------------------ |
| Keyword Search   | Search by job title                        |
| Location Filter  | Remote, Hybrid, Onsite                     |
| Employment Type  | Full-time, Part-time, Contract, Internship |
| Experience Level | Entry, Mid, Senior, Lead, Executive        |
| Company Filter   | Filter by specific company                 |
| Sort             | Newest, Relevant                           |

### 3.2 Job Details

- Full job description
- Company information
- Salary range (when available)
- Job requirements
- Application URL

### 3.3 Saved Jobs

- Bookmark jobs for later
- View all saved jobs in one place
- Remove from saved

---

## 4. Data Model

### 4.1 Job

```typescript
interface Job {
  id: string;
  companyId: string;
  externalId: string;
  title: string;
  description?: string;
  location?: string;
  locationType?: "REMOTE" | "HYBRID" | "ONSITE";
  employmentType?:
    | "FULL_TIME"
    | "PART_TIME"
    | "CONTRACT"
    | "INTERNSHIP"
    | "FREELANCE";
  experienceLevel?: "ENTRY" | "MID" | "SENIOR" | "LEAD" | "EXECUTIVE";
  department?: string;
  salaryMin?: number;
  salaryMax?: number;
  applicationUrl?: string;
  isActive: boolean;
  postedDate?: Date;
  scrapedAt: Date;
}
```

### 4.2 Company

```typescript
interface Company {
  id: string;
  name: string;
  slug: string;
  careerPageUrl?: string;
  logoUrl?: string;
  industry?: string;
  atsType: "GREENHOUSE" | "LEVER" | "WORKDAY" | "TALEO" | "ASHBY" | "CUSTOM";
  atsIdentifier?: string;
  isActive: boolean;
}
```

---

## 5. API Endpoints

### 5.1 Jobs

| Method | Endpoint               | Description            |
| ------ | ---------------------- | ---------------------- |
| GET    | `/api/board/jobs`      | List jobs with filters |
| GET    | `/api/board/jobs/[id]` | Get job details        |

### 5.2 Companies

| Method | Endpoint                    | Description         |
| ------ | --------------------------- | ------------------- |
| GET    | `/api/board/companies`      | List companies      |
| GET    | `/api/board/companies/[id]` | Get company details |

### 5.3 Saved Jobs

| Method | Endpoint                    | Description     |
| ------ | --------------------------- | --------------- |
| GET    | `/api/board/saved`          | List saved jobs |
| POST   | `/api/board/jobs/[id]/save` | Save job        |
| DELETE | `/api/board/jobs/[id]/save` | Unsave job      |

---

## 6. Job Scraping

### 6.1 Supported ATS Systems

| ATS        | Status     | Notes              |
| ---------- | ---------- | ------------------ |
| Greenhouse | ✅ Active  | Production ready   |
| Lever      | ✅ Active  | Production ready   |
| Workday    | 🔲 Planned | Future enhancement |
| Taleo      | 🔲 Planned | Future enhancement |
| Ashby      | 🔲 Planned | Future enhancement |

### 6.2 Scraping Schedule

- Default: Every 6 hours
- Configurable via admin settings
- Manual trigger available

### 6.3 Scraping Process

```
1. Fetch company job board URL
2. Parse jobs from ATS
3. Compare with existing jobs
4. Create new / Update existing / Mark deleted
5. Log results
```

---

## 7. Filtering Implementation

### 7.1 Search Query

```typescript
const where = {
  isActive: true,
  title: { contains: searchQuery, mode: "insensitive" },
  ...(locationType && { locationType }),
  ...(employmentType && { employmentType }),
  ...(experienceLevel && { experienceLevel }),
  ...(companyId && { companyId }),
};
```

### 7.2 Pagination

- Default: 20 jobs per page
- Maximum: 100 jobs per page
- Offset-based pagination

---

## 8. Performance

| Metric          | Target      |
| --------------- | ----------- |
| Initial load    | < 2 seconds |
| Filter response | < 500ms     |
| Search response | < 500ms     |

---

## 9. Related Documentation

- [User Manual](../07-manuals/user-manual.md)
- [API Overview](../04-api/overview.md)
- [Scraper Configuration](../06-guides/scraper.md)
