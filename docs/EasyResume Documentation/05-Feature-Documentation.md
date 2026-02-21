# Feature Documentation

> Complete feature specifications and implementation details for EasyResume

---

## 1. Core Features

### 1.1 Authentication

#### Overview

User registration and login with secure session management.

#### Technical Implementation

**Stack**: Better Auth with JWT sessions
**Storage**: PostgreSQL (Users, Sessions, Accounts tables)
**Security**: httpOnly cookies, bcrypt passwords, CSRF protection

#### Flow

```
Register → Validate → Hash Password → Create User → Create Session → Redirect to Dashboard
Login → Validate → Verify Password → Create Session → Redirect to Dashboard
```

#### API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

---

### 1.2 Master Resume Builder

#### Overview

Create and manage master resumes with all experience and sections.

#### Data Model

```typescript
interface Resume {
  id: string;
  userId: string;
  title: string;
  createdAt: DateTime;
  updatedAt: DateTime;
  versions: ResumeVersion[];
}

interface ResumeVersion {
  id: string;
  resumeId: string;
  label: string;
  jobTitle?: string;
  companyName?: string;
  jobDescription?: string;
  content: ResumeContent;
  templateId: string;
  isMaster: boolean;
  createdAt: DateTime;
  updatedAt: DateTime;
}
```

#### Section Types

- **Experience**: Role, company, dates, bullets
- **Education**: Degree, institution, dates, bullets
- **Skills**: Category, skill list
- **Projects**: Name, description, tech stack, bullets
- **Certifications**: Name, issuer, date
- **Custom**: Title, content

#### Editor Features

- Drag-and-drop section reordering
- Item reordering within sections
- Section visibility toggle
- Real-time autosave (2s debounce)
- Form validation with Zod schemas

---

### 1.3 Job-Tailored Version Cloning

#### Overview

Clone master resume and customize for specific job applications.

#### Cloning Logic

```typescript
function cloneContent(content: ResumeContent): ResumeContent {
  return structuredClone(content, {
    // Regenerate all IDs for new version
    cloneFunctions: {
      [Symbol.for("cuid")]: () => cuid(),
    },
  });
}
```

#### Version Creation Flow

```
User clicks "Create Version" → Enter job details → Clone master content → Create new version → Redirect to editor
```

#### Version Management

- Cannot delete master versions
- Auto-label generation: "{Company} — {Job Title}"
- Version duplication
- Template persistence per version

---

### 1.4 Keyword Analysis Engine

#### Overview

Analyze job descriptions and highlight matching keywords in resume content.

#### Processing Pipeline

```
Job Description (raw text)
    │
    ▼
┌──────────────────────┐
│  1. NORMALIZE         │  lowercase, remove punctuation
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  2. TOKENIZE          │  split by whitespace + delimiters
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  3. FILTER            │  remove stop words (150+ words)
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  4. EXTRACT N-GRAMS   │  unigrams + bigrams for compound terms
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  5. FREQUENCY COUNT   │  count occurrences per token
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  6. RANK & CLASSIFY   │  rank by frequency → assign importance
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────────────────────┐
│  7. COMPARE WITH RESUME                       │
│     matched = JD keywords ∩ Resume text       │
│     missing = JD keywords - Resume text       │
│     score   = (matched / total) × 100         │
└──────────────────────────────────────────────┘
```

#### Algorithm Details

**Stop Words List** (150+ words):

```typescript
const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "must",
  "shall",
  "can",
  "need",
  "dare",
  "ought",
  "used",
  "to",
  "of",
  "in",
  "for",
  "on",
  "with",
  "at",
  "by",
  "from",
  "as",
  "into",
  "through",
  "during",
  "before",
  "after",
  "above",
  "below",
  "between",
  "out",
  "off",
  "over",
  "under",
  "again",
  "further",
  "then",
  "once",
  "here",
  "there",
  "when",
  "where",
  "why",
  "how",
  "all",
  "both",
  "each",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "just",
  "about",
  "also",
  "and",
  "but",
  "or",
  "if",
  "while",
  "this",
  "that",
  "these",
  "those",
  "what",
  "which",
  "who",
  "whom",
  "we",
  "you",
  "your",
  "they",
  "their",
  "it",
  "its",
  "i",
  "me",
  "my",
  "he",
  "she",
  "him",
  "her",
  "us",
  "our",
  "them",
  "etc",
  "well",
  "ability",
  "experience",
  "work",
  "working",
  "role",
  "team",
  "company",
  "responsibilities",
  "qualifications",
  "requirements",
  "preferred",
  "required",
  "strong",
  "excellent",
  "looking",
  "opportunity",
  "position",
  "candidate",
  "ideal",
  "join",
]);
```

**Technical Terms Classification**:

```typescript
const TECHNICAL_TERMS = new Set([
  // Languages
  "javascript",
  "typescript",
  "python",
  "java",
  "go",
  "rust",
  "c++",
  "c#",
  "ruby",
  "php",
  "swift",
  "kotlin",
  // Frameworks
  "react",
  "angular",
  "vue",
  "next.js",
  "node.js",
  "express",
  "django",
  "flask",
  "spring",
  "rails",
  // Infrastructure
  "aws",
  "gcp",
  "azure",
  "docker",
  "kubernetes",
  "terraform",
  "ci/cd",
  "jenkins",
  "github actions",
  // Databases
  "postgresql",
  "mysql",
  "mongodb",
  "redis",
  "elasticsearch",
  // Concepts
  "graphql",
  "rest",
  "microservices",
  "api",
  "sql",
  "nosql",
  "agile",
  "scrum",
  "tdd",
  "devops",
]);
```

#### Response Schema

```typescript
interface KeywordAnalysisResponse {
  matchedKeywords: KeywordMatch[];
  missingKeywords: string[];
  matchScore: number; // 0-100
}

interface KeywordMatch {
  keyword: string;
  count: number; // Occurrences in resume
  importance: "high" | "medium" | "low";
}
```

---

### 1.5 PDF Export Engine

#### Overview

Generate professional A4 PDFs from resume content using @react-pdf/renderer.

#### Architecture

```
Resume Content + Template Config
    │
    ▼
React Component (Template) → Static HTML String
    │
    ▼
@react-pdf/renderer → PDF Document
    │
    ▼
Stream PDF Response
```

#### Template System

```typescript
interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  layoutConfig: TemplateLayoutConfig;
  isDefault: boolean;
}

interface TemplateLayoutConfig {
  columns: 1 | 2;
  headerStyle: "left-aligned" | "centered" | "split";
  sectionDivider: "line" | "space";
  bulletStyle: "disc" | "dash" | "square";
  dateAlignment: "right" | "inline";
  showIcons: boolean;
  accentPosition: "none" | "header" | "sidebar";
}
```

#### PDF Generation Flow

```
User clicks "Export PDF"
  → POST /api/export/:versionId
  → Fetch version content + template config
  → Render React template to HTML string
  → Inject fonts + styles
  → @react-pdf/renderer generates PDF
  → Stream PDF response with headers
  → Browser downloads file
```

#### PDF Constraints

- A4 page size (210mm × 297mm)
- Fonts embedded and consistent
- Multi-page resumes with proper page breaks
- Generation time < 5 seconds
- Filename: `{Name}_{Company}_Resume.pdf`

---

### 1.6 Live Preview Engine

#### Overview

Real-time preview of resume content as user edits.

#### Architecture

```
Editor State (Zustand) → Preview Panel (React)
    │
    ▼
Debounced Rendering (300ms)
    │
    ▼
Template Renderer → Preview DOM
```

#### Performance Optimizations

- Debounced preview rendering (300ms)
- Zustand selectors for specific state slices
- Memoized template components
- Virtual scrolling for long resumes

#### Preview Features

- Real-time content updates
- Template switching
- Zoom controls
- Page break indicators
- Mobile-responsive layout

---

### 1.7 Dashboard Management

#### Overview

Manage all resumes and versions in one place.

#### Dashboard Components

**Resume Cards**

```
┌─────────────────────────────────────────┐
│ ▌ PRODUCT MANAGER RESUME               │
│ ▌                                       │
│ ▌ 3 versions · Last edit 2h ago        │
│ ▌ ████████░░░░ 72% keyword match       │
│ ▌                                       │
│ ▌ [Edit]  [Clone]  [Export ↓]          │
└─────────────────────────────────────────┘
```

**Version Management**

- Expandable version lists per resume
- Version actions: Edit, Duplicate, Delete, Export
- Cannot delete master versions
- Confirmation dialogs for destructive actions

#### Dashboard Features

- Resume creation
- Version creation from master
- Resume deletion (cascades versions)
- Empty state with CTA
- Loading states and error handling

---

### 1.8 Template System

#### Overview

Multiple professional templates with different layouts.

#### MVP Templates

**1. ATS Single Column**

- Clean, single-column layout
- Optimized for ATS parsing
- No graphics, pure text

**2. Modern Two-Column**

- Contemporary split layout
- Sidebar for skills and education
- Visual hierarchy

**3. Compact Professional**

- Space-efficient layout
- For experienced professionals
- Clean, professional look

#### Template Configuration

```typescript
const templates = [
  {
    name: "ATS Single Column",
    slug: "ats-single",
    description: "Clean, single-column layout optimized for ATS parsing",
    isDefault: true,
    layoutConfig: {
      columns: 1,
      headerStyle: "left-aligned",
      sectionDivider: "line",
      bulletStyle: "disc",
      dateAlignment: "right",
      showIcons: false,
      accentPosition: "none",
    },
  },
  {
    name: "Modern Two-Column",
    slug: "modern-two-col",
    description:
      "Contemporary split layout with sidebar for skills and education",
    isDefault: false,
    layoutConfig: {
      columns: 2,
      headerStyle: "centered",
      sectionDivider: "space",
      bulletStyle: "dash",
      dateAlignment: "inline",
      showIcons: true,
      accentPosition: "sidebar",
    },
  },
  {
    name: "Compact Professional",
    slug: "compact-pro",
    description: "Space-efficient layout for experienced professionals",
    isDefault: false,
    layoutConfig: {
      columns: 1,
      headerStyle: "split",
      sectionDivider: "line",
      bulletStyle: "disc",
      dateAlignment: "right",
      showIcons: false,
      accentPosition: "header",
    },
  },
];
```

#### Template Features

- Real-time preview switching
- Template persistence per version
- Consistent styling across templates
- Mobile-responsive layouts

---

## 2. Technical Specifications

### 2.1 Editor State Management

#### Zustand Store Structure

```typescript
interface EditorState {
  content: ResumeContent;
  selectedSection?: string;
  selectedItem?: string;
  templateId: string;
  isDirty: boolean;
  isSaving: boolean;
}

interface EditorActions {
  setContent: (content: ResumeContent) => void;
  updatePersonal: (updates: Partial<PersonalInfo>) => void;
  addSection: (type: SectionType) => void;
  updateSection: (sectionId: string, updates: Partial<Section>) => void;
  deleteSection: (sectionId: string) => void;
  reorderSections: (newOrder: string[]) => void;
  updateItem: (sectionId: string, itemId: string, updates: any) => void;
  deleteItem: (sectionId: string, itemId: string) => void;
  reorderItems: (sectionId: string, newOrder: string[]) => void;
  setTemplate: (templateId: string) => void;
  markSaved: () => void;
  markDirty: () => void;
}
```

### 2.2 Autosave System

#### Implementation

```typescript
const useAutosave = () => {
  const { content, isDirty, markSaved } = useStore();

  useEffect(() => {
    if (!isDirty) return;

    const timer = setTimeout(async () => {
      try {
        await updateVersionContent(versionId, content);
        markSaved();
      } catch (error) {
        // Handle error
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [content, isDirty]);
};
```

### 2.3 Form Validation

#### Zod Schemas

```typescript
const personalInfoSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  location: z.string().optional(),
  summary: z.string().optional(),
  links: z.array(linkSchema).optional(),
});

const experienceItemSchema = z.object({
  id: z.string(),
  role: z.string().min(1, "Role is required"),
  company: z.string().min(1, "Company is required"),
  start: z.string(),
  end: z.string().optional(),
  bullets: z.array(z.string()).optional(),
});
```

---

## 3. Performance Considerations

### 3.1 Editor Performance

| Issue               | Solution                                      |
| ------------------- | --------------------------------------------- |
| Too many re-renders | Use Zustand selectors, React.memo             |
| Large content       | Debounced autosave (2s), virtual scrolling    |
| Preview lag         | Debounced preview (300ms), memoized templates |

### 3.2 PDF Performance

| Issue           | Solution                               |
| --------------- | -------------------------------------- |
| Slow generation | In-process @react-pdf/renderer (~50ms) |
| Large content   | Pagination logic, font embedding       |
| Memory usage    | Stream response, singleton browser     |

### 3.3 Database Performance

| Issue             | Solution                                   |
| ----------------- | ------------------------------------------ |
| JSONB queries     | Proper indexing, select only needed fields |
| Large content     | Content compression, efficient queries     |
| Connection limits | Connection pooling, Neon auto-scale        |

---

## 4. Error Handling

### 4.1 Client-Side Errors

```typescript
// Toast notifications for user-facing errors
const showError = (message: string) => {
  toast.error(message, {
    autoClose: 5000,
    position: "top-right",
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
  });
};
```

### 4.2 Server-Side Errors

```typescript
// Standardized error responses
interface ErrorResponse {
  success: false;
  error: {
    code: string; // "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED"
    message: string; // User-friendly
    details?: any; // Field-level errors
  };
}
```

### 4.3 Recovery Strategies

| Error Type       | Recovery Strategy               |
| ---------------- | ------------------------------- |
| Network failure  | Retry with exponential backoff  |
| Validation error | Show inline form errors         |
| Database error   | Retry, fallback to cached data  |
| PDF generation   | Retry, fallback to HTML preview |

---

## 5. Security Considerations

### 5.1 Data Validation

- All inputs validated with Zod schemas
- Sanitize user-generated content
- Prevent XSS attacks
- Validate file uploads

### 5.2 Access Control

- User ID ownership checks on all resources
- JWT-based authentication
- Session management with httpOnly cookies
- Rate limiting for API endpoints

### 5.3 Content Security

- Content Security Policy headers
- Prevent clickjacking
- Secure file downloads
- Input sanitization

---

## 6. Testing Strategy

### 6.1 Unit Tests

| Component         | Test Focus                        |
| ----------------- | --------------------------------- |
| Keyword Service   | NLP pipeline, stop words, scoring |
| Version Service   | Cloning logic, ID generation      |
| Template Renderer | Layout rendering, PDF generation  |
| Form Validation   | Schema validation, error messages |

### 6.2 Integration Tests

| Component  | Test Focus                              |
| ---------- | --------------------------------------- |
| API Routes | Request/response, error handling        |
| Database   | CRUD operations, transactions           |
| Auth Flow  | Registration, login, session management |
| PDF Export | Generation, file download               |

### 6.3 E2E Tests

| Flow               | Test Focus                   |
| ------------------ | ---------------------------- |
| Auth Flow          | Register → Login → Dashboard |
| Resume Creation    | Create → Edit → Export       |
| Version Management | Clone → Edit → Delete        |
| Keyword Analysis   | Paste JD → Analyze → Preview |

---

## 7. Future Enhancements

### 7.1 Post-MVP Features

**AI-Powered Suggestions**

- Resume content recommendations
- Keyword gap analysis
- ATS score predictions

**Advanced Templates**

- Creative templates
- Executive templates
- Tech-specific templates

**Collaboration Features**

- Team sharing
- Real-time collaboration
- Template sharing

**Analytics**

- Resume performance tracking
- Job application tracking
- Industry benchmarks

---

## 8. Technical Debt

### 8.1 Known Issues

| Issue                      | Priority | Timeline |
| -------------------------- | -------- | -------- |
| PDF generation performance | Medium   | Post-MVP |
| Mobile editor UX           | High     | Phase 2  |
| Template customization     | Low      | Phase 3  |
| Real-time collaboration    | Low      | Phase 4  |

### 8.2 Refactoring Opportunities

| Area                | Opportunity                     |
| ------------------- | ------------------------------- |
| State management    | Simplify Zustand store          |
| Component structure | Better separation of concerns   |
| API design          | More consistent response format |
| Testing             | Increase test coverage          |

---

_Last Updated: February 2026_
