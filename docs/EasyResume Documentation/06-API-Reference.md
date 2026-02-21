# API Reference

> Complete API documentation for EasyResume

---

## 1. Global Response Format

```typescript
// Success
{
  success: true,
  data: T,
  error: null
}

// Error
{
  success: false,
  data: null,
  error: {
    code: string,       // "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED"
    message: string,    // User-friendly
    details?: any       // Field-level errors
  }
}
```

### Status Codes

| Status | Meaning          |
| ------ | ---------------- |
| `200`  | Success          |
| `201`  | Created          |
| `400`  | Validation error |
| `401`  | Unauthorized     |
| `403`  | Forbidden        |
| `404`  | Not found        |
| `429`  | Rate limited     |
| `500`  | Server error     |

---

## 2. Authentication

### `POST /api/auth/register`

Create a new user account.

```typescript
// Request
{
  name: string;
  email: string;
  password: string;
}

// Response 201
{
  success: true,
  data: {
    user: {
      id: string;
      email: string;
      name: string;
    };
    token: string;
  }
}

// Error 400
{
  success: false,
  error: {
    code: "VALIDATION_ERROR",
    message: "Email already exists"
  }
}
```

### `POST /api/auth/login`

Authenticate user and create session.

```typescript
// Request
{
  email: string;
  password: string;
}

// Response 200
{
  success: true,
  data: {
    user: {
      id: string;
      email: string;
      name: string;
    };
    token: string;
  }
}

// Error 401
{
  success: false,
  error: {
    code: "INVALID_CREDENTIALS",
    message: "Invalid email or password"
  }
}
```

### `GET /api/auth/me`

Get current user information.

```typescript
// Response 200
{
  success: true,
  data: {
    id: string;
    email: string;
    name: string;
    createdAt: string;
  }
}
```

### `POST /api/auth/logout`

Clear user session.

```typescript
// Response 200
{
  success: true,
  data: { loggedOut: true }
}
```

---

## 3. Resumes

### `GET /api/resumes`

List all user resumes.

```typescript
// Response 200
{
  success: true,
  data: {
    resumes: [{
      id: string;
      title: string;
      createdAt: string;
      updatedAt: string;
      versionCount: number;
      masterVersion: {
        id: string;
        label: string;
      };
    }]
  }
}
```

### `POST /api/resumes`

Create a new resume with master version.

```typescript
// Request
{
  title: string;
}

// Response 201
{
  success: true,
  data: {
    id: string;
    title: string;
    masterVersionId: string;
  }
}
```

### `GET /api/resumes/:id`

Get resume details with versions.

```typescript
// Response 200
{
  success: true,
  data: {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    versions: [{
      id: string;
      label: string;
      jobTitle?: string;
      companyName?: string;
      templateId: string;
      isMaster: boolean;
      createdAt: string;
      updatedAt: string;
    }]
  }
}
```

### `PUT /api/resumes/:id`

Update resume title.

```typescript
// Request
{
  title: string;
}

// Response 200
{
  success: true,
  data: {
    id: string;
    title: string;
  }
}
```

### `DELETE /api/resumes/:id`

Delete resume and all versions.

```typescript
// Response 200
{
  success: true,
  data: { deleted: true }
}
```

---

## 4. Resume Versions

### `POST /api/versions`

Create a new job-tailored version from master.

```typescript
// Request
{
  resumeId: string;
  jobTitle: string;
  companyName: string;
  jobDescription?: string;
}

// Response 201
{
  success: true,
  data: {
    id: string;
    label: string;            // Auto: "Google — Senior SWE"
    jobTitle: string;
    companyName: string;
    content: ResumeContent;   // Deep-cloned from master
    templateId: string;
  }
}
```

### `GET /api/versions/:id`

Get version details.

```typescript
// Response 200
{
  success: true,
  data: {
    id: string;
    resumeId: string;
    label: string;
    jobTitle?: string;
    companyName?: string;
    jobDescription?: string;
    content: ResumeContent;
    templateId: string;
    isMaster: boolean;
    createdAt: string;
    updatedAt: string;
  }
}
```

### `PUT /api/versions/:id`

Update version content or metadata.

```typescript
// Request (all optional)
{
  content?: ResumeContent;
  templateId?: string;
  label?: string;
  jobTitle?: string;
  companyName?: string;
}

// Response 200
{
  success: true,
  data: { id: string; updatedAt: string }
}
```

### `DELETE /api/versions/:id`

Delete version (cannot delete master).

```typescript
// Response 200
{
  success: true,
  data: { deleted: true }
}

// Error 400 (if master)
{
  success: false,
  error: {
    code: "CANNOT_DELETE_MASTER",
    message: "Cannot delete master version"
  }
}
```

### `POST /api/versions/:id/duplicate`

Duplicate an existing version.

```typescript
// Request
{
  label?: string;  // Defaults to "Copy of {original}"
}

// Response 201
{
  success: true,
  data: { id: string; label: string }
}
```

---

## 5. PDF Export

### `POST /api/export/:versionId`

Generate and stream PDF.

```typescript
// Request body (optional)
{
  templateId?: string;  // Override template for this export
}

// Response 200
// Content-Type: application/pdf
// Content-Disposition: attachment; filename="Jane_Smith_Google_Resume.pdf"
// Body: PDF binary stream
```

### PDF Generation Constraints

- Max generation time: 5 seconds
- A4 page size (210mm × 297mm)
- Fonts embedded and consistent
- Multi-page resumes with proper page breaks
- Content-Type: `application/pdf`
- Content-Disposition: `attachment; filename="{Name}_{Company}_Resume.pdf"`

---

## 6. Keyword Analysis

### `POST /api/keywords/analyze`

Analyze job description keywords against resume content.

```typescript
// Request
{
  jobDescription: string;
  resumeText: string;
}

// Response 200
{
  success: true,
  data: {
    matchedKeywords: [{
      keyword: string;
      count: number;      // Occurrences in resume
      importance: "high" | "medium" | "low";
    }],
    missingKeywords: string[];
    matchScore: number;   // percentage 0-100
  }
}
```

### Keyword Processing

**Algorithm**:

1. Normalize: lowercase, remove punctuation
2. Tokenize: split by whitespace + delimiters
3. Filter: remove stop words (150+ words)
4. Extract n-grams: unigrams + bigrams
5. Count: frequency of each token
6. Classify: rank by frequency → importance
7. Compare: JD keywords ∩ Resume text

**Stop Words**: 150+ common English words and job posting filler words.

**Technical Terms**: Auto-classified as "high" importance.

---

## 7. Templates

### `GET /api/templates`

List available templates.

```typescript
// Response 200
{
  success: true,
  data: {
    templates: [{
      id: string;
      name: string;
      slug: string;
      description: string;
      layoutConfig: TemplateLayoutConfig;
      isDefault: boolean;
    }]
  }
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

---

## 8. Server Actions

### `actions/resume.actions.ts`

```typescript
"use server";

export async function createResume(
  formData: FormData,
): Promise<ActionResult<Resume>> {
  const { title } = z
    .object({
      title: z.string().min(1, "Title is required"),
    })
    .parse(formData);

  return await createResume(userId, title);
}

export async function updateResume(
  id: string,
  formData: FormData,
): Promise<ActionResult<Resume>> {
  const { title } = z
    .object({
      title: z.string().min(1, "Title is required"),
    })
    .parse(formData);

  return await updateResume(id, title);
}

export async function deleteResume(id: string): Promise<ActionResult<void>> {
  return await deleteResume(id);
}
```

### `actions/version.actions.ts`

```typescript
"use server";

export async function createVersion(
  formData: FormData,
): Promise<ActionResult<ResumeVersion>> {
  const { resumeId, jobTitle, companyName, jobDescription } = z
    .object({
      resumeId: z.string(),
      jobTitle: z.string().min(1, "Job title is required"),
      companyName: z.string().min(1, "Company name is required"),
      jobDescription: z.string().optional(),
    })
    .parse(formData);

  return await createVersion(resumeId, jobTitle, companyName, jobDescription);
}

export async function updateVersionContent(
  id: string,
  content: ResumeContent,
): Promise<ActionResult<void>> {
  return await updateVersionContent(id, content);
}

export async function deleteVersion(id: string): Promise<ActionResult<void>> {
  return await deleteVersion(id);
}

export async function duplicateVersion(
  id: string,
): Promise<ActionResult<ResumeVersion>> {
  return await duplicateVersion(id);
}
```

---

## 9. Request/Response Schemas

### `ResumeContent`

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

### `KeywordMatch`

```typescript
interface KeywordMatch {
  keyword: string;
  count: number; // Occurrences in resume
  importance: "high" | "medium" | "low";
}
```

### `TemplateLayoutConfig`

```typescript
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

---

## 10. Error Codes

| Code                    | Description                     | When Used                          |
| ----------------------- | ------------------------------- | ---------------------------------- |
| `VALIDATION_ERROR`      | Input validation failed         | Form validation, schema validation |
| `NOT_FOUND`             | Resource not found              | Invalid ID, missing resource       |
| `UNAUTHORIZED`          | User not authenticated          | Protected routes, missing session  |
| `FORBIDDEN`             | User not authorized             | Ownership check failed             |
| `CANNOT_DELETE_MASTER`  | Master version deletion blocked | Version deletion protection        |
| `RATE_LIMIT_EXCEEDED`   | Too many requests               | Rate limiting                      |
| `PDF_GENERATION_FAILED` | PDF generation error            | PDF export failure                 |

---

## 11. Rate Limiting

| Endpoint              | Limit                |
| --------------------- | -------------------- |
| Auth (login/register) | 5 req/min per IP     |
| Export PDF            | 10 req/min per user  |
| All others            | 100 req/min per user |

---

## 12. Security Headers

| Header                    | Value                                                   | Purpose                 |
| ------------------------- | ------------------------------------------------------- | ----------------------- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'` | XSS prevention          |
| `X-Frame-Options`         | `DENY`                                                  | Clickjacking prevention |
| `X-Content-Type-Options`  | `nosniff`                                               | MIME type protection    |
| `Referrer-Policy`         | `strict-origin-when-cross-origin`                       | Privacy                 |

---

## 13. API Testing

### Test Commands

```bash
# Test registration
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"password123"}'

# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'

# Test create resume
curl -X POST http://localhost:3000/api/resumes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"My Resume"}'

# Test export PDF
curl -X POST http://localhost:3000/api/export/123 \
  -H "Authorization: Bearer <token>" \
  -o resume.pdf
```

---

## 14. API Evolution

### Versioning Strategy

- No URL versioning (keep URLs clean)
- Use headers for API version negotiation
- Maintain backward compatibility
- Document breaking changes in release notes

### Deprecation Policy

- Mark endpoints as deprecated 3 months before removal
- Provide migration guides
- Support deprecated endpoints for 6 months
- Notify users via email and dashboard

---

_Last Updated: February 2026_
