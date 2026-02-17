# 06 — API Contracts

> All endpoints, request/response shapes, error handling, and Server Actions.

---

## Global Response Format

```typescript
// Success
{ success: true, data: T, error: null }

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

| Status | Meaning |
|--------|---------|
| `200` | Success |
| `201` | Created |
| `400` | Validation error |
| `401` | Unauthorized |
| `403` | Forbidden |
| `404` | Not found |
| `429` | Rate limited |
| `500` | Server error |

---

## 1. Authentication

### `POST /api/auth/register`

```typescript
// Request
{ name: string; email: string; password: string; }

// Response 201
{ success: true, data: { user: { id, email, name }, token: string } }

// Error 400
{ success: false, error: { code: "VALIDATION_ERROR", message: "Email already exists" } }
```

### `POST /api/auth/login`

```typescript
// Request
{ email: string; password: string; }

// Response 200
{ success: true, data: { user: { id, email, name }, token: string } }

// Error 401
{ success: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } }
```

### `GET /api/auth/me`

```typescript
// Response 200 (requires auth cookie)
{ success: true, data: { id, email, name, createdAt } }
```

---

## 2. Resumes

> All require authentication. Users access only their own resumes.

### `GET /api/resumes`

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
      masterVersion: { id: string; label: string; }
    }]
  }
}
```

### `POST /api/resumes`

Creates resume + master version with empty content.

```typescript
// Request
{ title: string }

// Response 201
{ success: true, data: { id, title, masterVersionId } }
```

### `GET /api/resumes/:id`

```typescript
// Response 200
{
  success: true,
  data: {
    id, title, createdAt, updatedAt,
    versions: [{
      id, label, jobTitle, companyName,
      templateId, isMaster, createdAt, updatedAt
    }]
  }
}
```

### `PUT /api/resumes/:id`

```typescript
// Request
{ title: string }
// Response 200
{ success: true, data: { id, title } }
```

### `DELETE /api/resumes/:id`

Cascades all versions.

```typescript
// Response 200
{ success: true, data: { deleted: true } }
```

---

## 3. Resume Versions

### `POST /api/versions`

Clone master into a new job-tailored version.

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
    id, label,            // Auto: "Google — Senior SWE"
    jobTitle, companyName,
    content: ResumeContent,  // Deep-cloned from master
    templateId
  }
}
```

### `GET /api/versions/:id`

```typescript
// Response 200
{
  success: true,
  data: {
    id, resumeId, label, jobTitle, companyName,
    jobDescription, content: ResumeContent,
    templateId, isMaster, createdAt, updatedAt
  }
}
```

### `PUT /api/versions/:id`

Autosave target. Partial update.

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
{ success: true, data: { id, updatedAt } }
```

### `DELETE /api/versions/:id`

Cannot delete master version.

```typescript
// Response 200
{ success: true, data: { deleted: true } }

// Error 400 (if master)
{ success: false, error: { code: "CANNOT_DELETE_MASTER", message: "Cannot delete master version" } }
```

### `POST /api/versions/:id/duplicate`

```typescript
// Request
{ label?: string }  // Defaults to "Copy of {original}"

// Response 201
{ success: true, data: { id, label } }
```

---

## 4. PDF Export

### `POST /api/export/:versionId`

Generates and streams PDF.

```typescript
// Request body (optional)
{ templateId?: string }  // Override template for this export

// Response 200
// Content-Type: application/pdf
// Content-Disposition: attachment; filename="Jane_Smith_Google_Resume.pdf"
// Body: PDF binary stream
```

Constraints:
- Max generation time: 5 seconds
- A4 page size (210mm × 297mm)
- Fonts embedded
- Proper page breaks

---

## 5. Keyword Analysis

### `POST /api/keywords/analyze`

```typescript
// Request
{ jobDescription: string; resumeText: string; }

// Response 200
{
  success: true,
  data: {
    matchedKeywords: [
      { keyword: "typescript", count: 3, importance: "high" }
    ],
    missingKeywords: ["kubernetes", "terraform"],
    matchScore: 68   // percentage 0–100
  }
}
```

---

## 6. Templates

### `GET /api/templates`

```typescript
// Response 200
{
  success: true,
  data: {
    templates: [{
      id, name, slug, description,
      layoutConfig: TemplateLayoutConfig,
      isDefault: boolean
    }]
  }
}
```

---

## 7. Health Check

### `GET /api/health`

```typescript
// Response 200
{
  status: "ok",
  timestamp: string,
  database: "connected" | "error"
}
```

---

## 8. Server Actions

> Preferred for form-based mutations (Next.js Server Actions).

```typescript
// actions/resume.actions.ts
"use server"
export async function createResume(formData: FormData): Promise<ActionResult<Resume>>
export async function updateResume(id: string, formData: FormData): Promise<ActionResult<Resume>>
export async function deleteResume(id: string): Promise<ActionResult<void>>

// actions/version.actions.ts
"use server"
export async function createVersion(formData: FormData): Promise<ActionResult<ResumeVersion>>
export async function updateVersionContent(id: string, content: ResumeContent): Promise<ActionResult<void>>
export async function deleteVersion(id: string): Promise<ActionResult<void>>
export async function duplicateVersion(id: string): Promise<ActionResult<ResumeVersion>>

// Shared type
type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }
```

---

## 9. Rate Limiting

| Endpoint | Limit |
|----------|-------|
| Auth (login/register) | 5 req/min per IP |
| Export PDF | 10 req/min per user |
| All others | 100 req/min per user |
