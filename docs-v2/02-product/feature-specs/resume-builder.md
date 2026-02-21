# Resume Builder Feature Specification

> Detailed technical specification for the Resume Builder feature.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. Overview

The Resume Builder allows users to create, edit, and export professional resumes. Users can create multiple resumes with different versions tailored for specific job applications.

---

## 2. User Experience

### 2.1 Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  My Resumes                              [+ Create Resume] │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                    │
│  │ Resume 1│  │ Resume 2│  │ Resume 3│                    │
│  │ Primary │  │ Version │  │ Version │                    │
│  │ Engineering│  │ Frontend │ │ Backend  │                    │
│  │ [Edit]  │  │ [Edit]  │  │ [Edit]  │                    │
│  │ [Export]│  │ [Export]│  │ [Export]│                    │
│  └─────────┘  └─────────┘  └─────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Editor Layout

```
┌─────────────────────────────────────────────────────────────┐
│  [← Back]  Resume Name           [Preview] [Export PDF] │
├──────────────┬────────────────────────────────────────────┤
│  TEMPLATES   │                                            │
│  ┌────────┐ │                                            │
│  │ ATS    │ │         RESUME PREVIEW                     │
│  ├────────┤ │                                            │
│  │Modern  │ │   ┌────────────────────────────────────┐  │
│  ├────────┤ │   │  John Doe                            │  │
│  │Compact │ │   │  Software Engineer                  │  │
│  ├────────┤ │   │  john@email.com | San Francisco     │  │
│  │Creative│ │   └────────────────────────────────────┘  │
│  ├────────┤ │                                            │
│  │Executive│ │   Experience                              │
│  ├────────┤ │   ┌────────────────────────────────────┐  │
│  │ Tech   │ │   │  Senior Developer - Company A       │  │
│  └────────┘ │   │  2020 - Present                    │  │
│             │   │  • Built API serving 1M users       │  │
│  SECTIONS   │   └────────────────────────────────────┘  │
│  ┌────────┐ │                                            │
│  │Personal │ │                                            │
│  ├────────┤ │                                            │
│  │Summary │ │                                            │
│  ├────────┤ │                                            │
│  │Experience│ │                                            │
│  ├────────┤ │                                            │
│  │Education│ │                                            │
│  ├────────┤ │                                            │
│  │ Skills │ │                                            │
│  ├────────┤ │                                            │
│  │Projects│ │                                            │
│  └────────┘ │                                            │
└──────────────┴────────────────────────────────────────────┘
```

---

## 3. Features

### 3.1 Resume Management

| Feature       | Description                    |
| ------------- | ------------------------------ |
| Create Resume | Create new resume with name    |
| Rename Resume | Change resume name             |
| Delete Resume | Remove resume and all versions |
| Set Primary   | Mark one resume as default     |
| Duplicate     | Copy entire resume             |

### 3.2 Sections

| Section        | Fields                                                          |
| -------------- | --------------------------------------------------------------- |
| Personal Info  | Name, email, phone, location, LinkedIn URL, Portfolio URL       |
| Summary        | Rich text (bold, italic, lists)                                 |
| Experience     | Job title, company, location, start date, end date, description |
| Education      | Degree, institution, field of study, dates, details             |
| Skills         | Skill tags (categorized: Technical, Soft)                       |
| Projects       | Name, description, technologies, URL, dates                     |
| Certifications | Name, issuer, date, URL                                         |
| Custom         | Title, content                                                  |

### 3.3 Templates

| Template           | Use Case                                   | Layout                         |
| ------------------ | ------------------------------------------ | ------------------------------ |
| ATS Single         | Tech companies, Applicant Tracking Systems | Single column, simple          |
| Modern Two Column  | Creative roles                             | Two columns, sidebar           |
| Compact Pro        | Experienced professionals                  | Dense, space-efficient         |
| Creative Portfolio | Designers, creatives                       | Unique design                  |
| Executive Minimal  | Senior roles                               | Clean, professional            |
| Tech Modern        | Software engineers                         | Tech-focused, skill highlights |

### 3.4 Export

- **PDF Generation**: React PDF renderer
- **Sizes**: A4 (default), Letter
- **Quality**: High-resolution, print-ready

---

## 4. Data Model

### 4.1 Resume

```typescript
interface Resume {
  id: string;
  userId: string;
  name: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### 4.2 ResumeVersion

```typescript
interface ResumeVersion {
  id: string;
  resumeId: string;
  content: ResumeContent;
  templateId: string;
  jobTitle?: string;
  tailoredFor?: string;
  keywords: string[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface ResumeContent {
  personal: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    portfolio?: string;
  };
  summary?: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications?: Certification[];
  custom?: CustomSection[];
}

interface Experience {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  details?: string;
}

interface Skill {
  id: string;
  name: string;
  category: "technical" | "soft";
}

interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
  startDate?: string;
  endDate?: string;
}
```

---

## 5. API Endpoints

### 5.1 Resume CRUD

| Method | Endpoint            | Description         |
| ------ | ------------------- | ------------------- |
| GET    | `/api/resumes`      | List user's resumes |
| POST   | `/api/resumes`      | Create new resume   |
| GET    | `/api/resumes/[id]` | Get resume details  |
| PATCH  | `/api/resumes/[id]` | Update resume       |
| DELETE | `/api/resumes/[id]` | Delete resume       |

### 5.2 Version Management

| Method | Endpoint                       | Description       |
| ------ | ------------------------------ | ----------------- |
| GET    | `/api/resumes/[id]/versions`   | List versions     |
| POST   | `/api/resumes/[id]/versions`   | Create version    |
| GET    | `/api/versions/[id]`           | Get version       |
| PATCH  | `/api/versions/[id]`           | Update version    |
| DELETE | `/api/versions/[id]`           | Delete version    |
| POST   | `/api/versions/[id]/duplicate` | Duplicate version |

### 5.3 Export

| Method | Endpoint                   | Description  |
| ------ | -------------------------- | ------------ |
| GET    | `/api/export/[versionId]`  | Export PDF   |
| GET    | `/api/preview/[versionId]` | Preview HTML |

---

## 6. Technical Implementation

### 6.1 Frontend Components

| Component        | Description                |
| ---------------- | -------------------------- |
| ResumeDashboard  | Resume list and management |
| ResumeEditor     | Main editing interface     |
| TemplateSelector | Template picker            |
| SectionEditor    | Individual section editing |
| LivePreview      | Real-time preview          |
| ExportButton     | PDF generation trigger     |

### 6.2 State Management

- **Zustand** for local state
- **Server Actions** for mutations
- **Optimistic updates** for better UX

### 6.3 PDF Generation

```typescript
// Using React PDF
import { Document, Page, Text, View } from '@react-pdf/renderer';

const ResumePDF = ({ content, template }) => (
  <Document>
    <Page size="A4" style={template.styles}>
      <PersonalInfo data={content.personal} />
      <Summary text={content.summary} />
      <ExperienceList items={content.experience} />
      <EducationList items={content.education} />
      <SkillsList items={content.skills} />
    </Page>
  </Document>
);
```

---

## 7. Keyboard Shortcuts

| Shortcut     | Action         |
| ------------ | -------------- |
| Ctrl/Cmd + S | Save           |
| Ctrl/Cmd + P | Preview        |
| Ctrl/Cmd + E | Export PDF     |
| Tab          | Next field     |
| Shift + Tab  | Previous field |

---

## 8. Accessibility

- All form fields have labels
- Keyboard navigation supported
- ARIA attributes for screen readers
- Color contrast meets WCAG AA

---

## 9. Related Documentation

- [User Manual](../07-manuals/user-manual.md)
- [API Overview](../04-api/overview.md)
- [Database Schema](../05-database/schema.md)
