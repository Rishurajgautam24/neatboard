# 12 — Testing Strategy

> Pragmatic testing for MVP. Focus on what breaks, not coverage numbers.

---

## 1. Testing Pyramid

```
         ╱╲
        ╱ E2E ╲        ← Few: Critical user journeys
       ╱────────╲
      ╱Integration╲    ← Some: API + DB interactions
     ╱──────────────╲
    ╱   Unit Tests    ╲  ← Many: Business logic, utilities
   ╱════════════════════╲
```

| Layer | Focus | Tools | Count Target |
|-------|-------|-------|-------------|
| **Unit** | Logic, utilities, transforms | Vitest | ~30 tests |
| **Integration** | API routes, Server Actions, DB | Vitest + Prisma | ~15 tests |
| **E2E** | Critical user flows | Playwright | ~5–8 tests |

---

## 2. Testing Tools

| Tool | Purpose | Why |
|------|---------|-----|
| **Vitest** | Unit + integration tests | Fast, ESM-native, TS support, Jest-compatible |
| **Playwright** | E2E browser testing | Already installed for PDF; reuse for tests |
| **@testing-library/react** | Component testing | Accessible queries, user-centric |
| **MSW** | API mocking | Mock Server Actions in component tests |

### Setup

```bash
pnpm add -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom msw
```

---

## 3. What to Test (Priority Order)

### P0: Must Test (Breaks = Broken Product)

| Area | What to Test | Type |
|------|-------------|------|
| **Version cloning** | Deep clone produces independent copy, all IDs regenerated | Unit |
| **Keyword engine** | Normalize, tokenize, stop word filtering, scoring | Unit |
| **Resume content transforms** | Flatten to text, section reordering, item CRUD | Unit |
| **Auth flow** | Register → login → session persist → unauthorized redirect | Integration |
| **Resume CRUD API** | Create, read, update, delete with ownership checks | Integration |
| **Version CRUD API** | Create (clone), update content, delete (block master) | Integration |
| **PDF export** | Generates valid PDF, correct Content-Type, <5s | Integration |

### P1: Should Test (Breaks = Bad UX)

| Area | What to Test | Type |
|------|-------------|------|
| **Autosave** | Debounce fires, content persists, indicator updates | Integration |
| **Template rendering** | Each template renders without errors with sample data | Unit |
| **Zustand store** | All actions mutate state correctly | Unit |
| **Form validation** | Zod schemas reject invalid input | Unit |

### P2: Nice to Have

| Area | What to Test | Type |
|------|-------------|------|
| **Dashboard UI** | Cards render, expand/collapse, actions work | E2E |
| **Responsive layout** | Editor adapts on mobile viewport | E2E |
| **Error states** | Network errors show toast, invalid input shows errors | Component |

---

## 4. Test File Organization

```
src/
├── modules/
│   ├── keyword/
│   │   ├── keyword.service.ts
│   │   └── __tests__/
│   │       └── keyword.service.test.ts    # Unit tests
│   ├── version/
│   │   ├── version.service.ts
│   │   └── __tests__/
│   │       └── version.service.test.ts    # Unit + integration
│   └── export/
│       ├── export.service.ts
│       └── __tests__/
│           └── export.service.test.ts     # Integration
│
├── store/
│   ├── editor.store.ts
│   └── __tests__/
│       └── editor.store.test.ts           # Unit tests
│
└── e2e/                                   # Root level E2E
    ├── auth.spec.ts
    ├── resume-crud.spec.ts
    ├── editor.spec.ts
    └── export.spec.ts
```

---

## 5. Unit Test Examples

### Keyword Service

```typescript
// modules/keyword/__tests__/keyword.service.test.ts
import { describe, it, expect } from 'vitest';
import { normalize, tokenize, removeStopWords, analyzeKeywords } from '../keyword.service';

describe('keyword.service', () => {
  describe('normalize', () => {
    it('lowercases and removes punctuation', () => {
      expect(normalize('TypeScript, React.js!')).toBe('typescript react.js');
    });
    it('preserves technical terms', () => {
      expect(normalize('C++ and C# developer')).toBe('c++ and c# developer');
    });
  });

  describe('analyzeKeywords', () => {
    it('returns matched and missing keywords', () => {
      const result = analyzeKeywords(
        'Looking for TypeScript React developer with AWS experience',
        'Experienced TypeScript React developer with 5 years'
      );
      expect(result.matchedKeywords.map(k => k.keyword)).toContain('typescript');
      expect(result.matchedKeywords.map(k => k.keyword)).toContain('react');
      expect(result.missingKeywords).toContain('aws');
      expect(result.matchScore).toBeGreaterThan(0);
    });
  });
});
```

### Version Cloning

```typescript
// modules/version/__tests__/version.service.test.ts
import { describe, it, expect } from 'vitest';
import { cloneContent } from '../version.service';

describe('cloneContent', () => {
  it('produces a deep copy with new IDs', () => {
    const original = {
      personal: { name: 'Jane', email: 'jane@test.com', /* ... */ },
      sections: [
        { id: 'sec_01', type: 'experience', items: [{ id: 'exp_01', /* ... */ }] }
      ],
      style: { fontFamily: 'inter', /* ... */ }
    };

    const cloned = cloneContent(original);

    // Content matches
    expect(cloned.personal.name).toBe('Jane');
    // IDs are different
    expect(cloned.sections[0].id).not.toBe(original.sections[0].id);
    expect(cloned.sections[0].items[0].id).not.toBe(original.sections[0].items[0].id);
    // Mutating clone doesn't affect original
    cloned.personal.name = 'John';
    expect(original.personal.name).toBe('Jane');
  });
});
```

---

## 6. Integration Test Examples

### Resume API

```typescript
// modules/resume/__tests__/resume.service.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { prisma } from '@/lib/db';
import { createResume, getResumes, deleteResume } from '../resume.service';

describe('resume.service (integration)', () => {
  let userId: string;

  beforeEach(async () => {
    // Clean up and create test user
    await prisma.user.deleteMany();
    const user = await prisma.user.create({ data: { email: 'test@test.com', name: 'Test' } });
    userId = user.id;
  });

  it('creates resume with master version', async () => {
    const resume = await createResume(userId, 'My Resume');
    expect(resume.title).toBe('My Resume');
    expect(resume.versions).toHaveLength(1);
    expect(resume.versions[0].isMaster).toBe(true);
  });

  it('enforces ownership on read', async () => {
    await createResume(userId, 'My Resume');
    const resumes = await getResumes('different-user-id');
    expect(resumes).toHaveLength(0);
  });
});
```

---

## 7. E2E Test Examples

### Auth Flow

```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('register → login → dashboard', async ({ page }) => {
    // Register
    await page.goto('/register');
    await page.fill('[name="name"]', 'Test User');
    await page.fill('[name="email"]', `test-${Date.now()}@test.com`);
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');

    // Logout
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout"]');

    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });

  test('unauthorized redirect', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/login/);
  });
});
```

### Resume CRUD

```typescript
// e2e/resume-crud.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Resume Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login (helper or fixture)
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@test.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('create resume → edit → export', async ({ page }) => {
    // Create resume
    await page.click('[data-testid="create-resume"]');
    await page.fill('[name="title"]', 'Test Resume');
    await page.click('[data-testid="submit"]');

    // Should redirect to editor
    await expect(page).toHaveURL(/editor/);

    // Fill personal info
    await page.fill('[name="personal.name"]', 'Jane Smith');
    await page.fill('[name="personal.email"]', 'jane@example.com');

    // Wait for autosave
    await expect(page.locator('[data-testid="save-indicator"]')).toContainText('Saved');
  });
});
```

---

## 8. Test Configuration

### `vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    exclude: ['e2e/**'],
    coverage: {
      reporter: ['text', 'html'],
      include: ['src/modules/**', 'src/store/**'],
    },
  },
  resolve: {
    alias: { '@': resolve(__dirname, './src') },
  },
});
```

### `playwright.config.ts`

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 1,
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
  },
});
```

---

## 9. Test Commands

```bash
# Run all unit + integration tests
pnpm vitest

# Run with coverage
pnpm vitest --coverage

# Run E2E tests
pnpm playwright test

# Run specific test file
pnpm vitest run src/modules/keyword/__tests__/keyword.service.test.ts
```

---

## 10. Testing Principles

| Principle | Rule |
|-----------|------|
| **Test behavior, not implementation** | Assert outputs, not internal state |
| **No mocking unless necessary** | Prefer real DB for integration tests |
| **Each test is independent** | No shared state between tests |
| **Fast by default** | Unit tests < 1s each |
| **Coverage is a guide, not a target** | Don't chase 100% — test what matters |
| **AAA pattern** | Arrange → Act → Assert in every test |
