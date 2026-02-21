# Engineering Guide

> Complete development setup, testing strategy, and engineering best practices

---

## 1. Development Setup

### Prerequisites

| Tool    | Version | Purpose          |
| ------- | ------- | ---------------- |
| Node.js | 20+     | Runtime          |
| pnpm    | 9+      | Package manager  |
| Docker  | Latest  | Local PostgreSQL |
| Git     | Latest  | Version control  |
| VS Code | Latest  | Recommended IDE  |

### Quick Start

```bash
# 1. Clone and install
git clone <repo-url>
cd EasyResume
pnpm install

# 2. Start local database
docker compose up -d

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local with your values

# 4. Run migrations + seed
pnpm prisma migrate dev
pnpm prisma db seed

# 5. Start dev server
pnpm dev
```

### Environment Variables

### `.env.example`

```bash
# ─────────────────────────────────────
# DATABASE
# ─────────────────────────────────────
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/easyresume?schema=public"

# ─────────────────────────────────────
# BETTER AUTH
# ─────────────────────────────────────
BETTER_AUTH_SECRET="generate-a-random-secret-here"
BETTER_AUTH_URL="http://localhost:3000"

# ─────────────────────────────────────
# APP
# ─────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"

# ─────────────────────────────────────
# PDF EXPORT (Optional overrides)
# ─────────────────────────────────────
# PLAYWRIGHT_CHROMIUM_PATH=""  # Custom Chromium path (if needed)
# PDF_TIMEOUT_MS="5000"        # Max PDF generation time
```

### Docker Compose (Local Dev)

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:16-alpine
    container_name: easyresume-db
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: easyresume
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

---

## 2. Package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev --turbo",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --ext .ts,.tsx",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "type-check": "tsc --noEmit",
    "db:push": "prisma db push",
    "db:migrate": "prisma migrate dev",
    "db:migrate:prod": "prisma migrate deploy",
    "db:seed": "prisma db seed",
    "db:studio": "prisma studio",
    "db:reset": "prisma migrate reset",
    "postinstall": "prisma generate"
  }
}
```

---

## 3. Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (dashboard)/       # Protected pages
│   ├── api/               # Route handlers
│   └── layout.tsx
│
├── modules/               # Domain modules
│   ├── auth/
│   │   ├── auth.service.ts
│   │   ├── auth.client.ts
│   │   └── __tests__/
│   ├── resume/
│   │   ├── resume.service.ts
│   │   ├── resume.client.ts
│   │   └── __tests__/
│   ├── version/
│   │   ├── version.service.ts
│   │   ├── version.client.ts
│   │   └── __tests__/
│   ├── template/
│   │   ├── template.service.ts
│   │   └── template.client.ts
│   ├── export/
│   │   ├── export.service.ts
│   │   └── export.client.ts
│   └── keyword/
│       ├── keyword.service.ts
│       └── keyword.client.ts
│
├── components/            # Shared UI components
│   ├── ui/               # Base components (Button, Input, etc.)
│   │   ├── button/
│   │   ├── input/
│   │   ├── card/
│   │   └── modal/
│   ├── editor/           # Editor components
│   │   ├── editor.tsx
│   │   ├── section-editor.tsx
│   │   ├── item-editor.tsx
│   │   └── personal-editor.tsx
│   └── templates/        # Resume templates
│       ├── ats-single.tsx
│       ├── modern-two-col.tsx
│       └── compact-pro.tsx
│
├── store/                 # Zustand stores
│   ├── editor.store.ts
│   └── index.ts
│
├── lib/                   # Utilities
│   ├── db.ts             # Prisma client
│   ├── auth.ts           # Better Auth config
│   ├── utils.ts          # Helper functions
│   └── types.ts          # Shared types
│
├── types/                 # Shared TypeScript types
│   ├── resume.ts         # Resume content types
│   ├── keyword.ts        # Keyword analysis types
│   └── index.ts
│
├── hooks/                 # Custom React hooks
│   ├── use-autosave.ts
│   ├── use-debounce.ts
│   └── use-selection.ts
│
├── actions/               # Server Actions
│   ├── resume.actions.ts
│   ├── version.actions.ts
│   └── auth.actions.ts
│
└── test-setup.ts          # Test configuration
```

---

## 4. Development Workflow

### Git Strategy

| Branch   | Purpose               | Merges To       |
| -------- | --------------------- | --------------- |
| `main`   | Production-ready code | -               |
| `dev`    | Integration branch    | `main`          |
| `feat/*` | Feature branches      | `dev`           |
| `fix/*`  | Bug fixes             | `dev` or `main` |

### Commit Convention

```
feat: add resume CRUD endpoints
fix: prevent master version deletion
chore: update dependencies
refactor: extract editor state logic
docs: update API contracts
test: add keyword service tests
```

### Code Review Checklist

- [ ] Tests pass (`pnpm test`)
- [ ] Linting passes (`pnpm lint`)
- [ ] TypeScript compiles (`pnpm type-check`)
- [ ] No console errors in development
- [ ] Documentation updated
- [ ] Feature branches merged to `dev` first

---

## 5. Testing Strategy

### Testing Pyramid

```
         ╱╲
        ╱ E2E ╲        ← Few: Critical user journeys
       ╱────────╲
      ╱Integration╲    ← Some: API + DB interactions
     ╱──────────────╲
    ╱   Unit Tests    ╲  ← Many: Business logic, utilities
   ╱════════════════════╲
```

### Test Coverage Targets

| Layer           | Focus                          | Tools           | Count Target |
| --------------- | ------------------------------ | --------------- | ------------ |
| **Unit**        | Logic, utilities, transforms   | Vitest          | ~30 tests    |
| **Integration** | API routes, Server Actions, DB | Vitest + Prisma | ~15 tests    |
| **E2E**         | Critical user flows            | Playwright      | ~5-8 tests   |

### Test Commands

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

### Test File Organization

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

## 6. Testing Examples

### Unit Test - Keyword Service

```typescript
// modules/keyword/__tests__/keyword.service.test.ts
import { describe, it, expect } from "vitest";
import {
  normalize,
  tokenize,
  removeStopWords,
  analyzeKeywords,
} from "../keyword.service";

describe("keyword.service", () => {
  describe("normalize", () => {
    it("lowercases and removes punctuation", () => {
      expect(normalize("TypeScript, React.js!")).toBe("typescript react.js");
    });
    it("preserves technical terms", () => {
      expect(normalize("C++ and C# developer")).toBe("c++ and c# developer");
    });
  });

  describe("analyzeKeywords", () => {
    it("returns matched and missing keywords", () => {
      const result = analyzeKeywords(
        "Looking for TypeScript React developer with AWS experience",
        "Experienced TypeScript React developer with 5 years",
      );
      expect(result.matchedKeywords.map((k) => k.keyword)).toContain(
        "typescript",
      );
      expect(result.matchedKeywords.map((k) => k.keyword)).toContain("react");
      expect(result.missingKeywords).toContain("aws");
      expect(result.matchScore).toBeGreaterThan(0);
    });
  });
});
```

### Integration Test - Resume Service

```typescript
// modules/resume/__tests__/resume.service.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import { prisma } from "@/lib/db";
import { createResume, getResumes, deleteResume } from "../resume.service";

describe("resume.service (integration)", () => {
  let userId: string;

  beforeEach(async () => {
    await prisma.user.deleteMany();
    const user = await prisma.user.create({
      data: { email: "test@test.com", name: "Test" },
    });
    userId = user.id;
  });

  it("creates resume with master version", async () => {
    const resume = await createResume(userId, "My Resume");
    expect(resume.title).toBe("My Resume");
    expect(resume.versions).toHaveLength(1);
    expect(resume.versions[0].isMaster).toBe(true);
  });

  it("enforces ownership on read", async () => {
    await createResume(userId, "My Resume");
    const resumes = await getResumes("different-user-id");
    expect(resumes).toHaveLength(0);
  });
});
```

### E2E Test - Auth Flow

```typescript
// e2e/auth.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("register → login → dashboard", async ({ page }) => {
    // Register
    await page.goto("/register");
    await page.fill('[name="name"]', "Test User");
    await page.fill('[name="email"]', `test-${Date.now()}@test.com`);
    await page.fill('[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard");

    // Logout
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout"]');

    // Should redirect to login
    await expect(page).toHaveURL("/login");
  });

  test("unauthorized redirect", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/login/);
  });
});
```

---

## 7. Code Quality

### ESLint Configuration

```json
{
  "extends": [
    "next/core-web-vitals",
    "next/typescript",
    "next/style",
    "@typescript-eslint/recommended",
    "prettier"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn"
  }
}
```

### Prettier Configuration

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## 8. Performance Guidelines

### Editor Performance

| Issue               | Solution                                      |
| ------------------- | --------------------------------------------- |
| Too many re-renders | Use Zustand selectors, React.memo             |
| Large content       | Debounced autosave (2s), virtual scrolling    |
| Preview lag         | Debounced preview (300ms), memoized templates |

### Bundle Optimization

- Use dynamic imports for large components
- Code-split templates
- Optimize images with Next.js Image component
- Use CSS-in-JS sparingly

---

## 9. Security Best Practices

### Authentication

- Use httpOnly cookies for JWT
- Implement CSRF protection
- Validate all inputs with Zod
- Never expose sensitive data in client bundle

### Data Protection

- Sanitize all user inputs
- Use parameterized queries (Prisma)
- Implement rate limiting
- Store passwords with bcrypt

---

## 10. Deployment Configuration

### Vercel Configuration

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": ".next/standalone",
  "installCommand": "pnpm install",
  "framework": "nextjs",
  "nodeVersion": "20",
  "env": {
    "DATABASE_URL": "@database-url",
    "BETTER_AUTH_SECRET": "@better-auth-secret",
    "BETTER_AUTH_URL": "@better-auth-url",
    "NEXT_PUBLIC_APP_URL": "@next-public-app-url"
  }
}
```

### Environment Variables for Production

```bash
DATABASE_URL="postgresql://...@neon.tech/easyresume"
BETTER_AUTH_SECRET="random-64-char-string"
BETTER_AUTH_URL="https://your-app.vercel.app"
NEXT_PUBLIC_APP_URL="https://your-app.vercel.app"
NODE_ENV="production"
```

---

## 11. Monitoring and Logging

### Health Check

```typescript
// app/api/health/route.ts
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    return Response.json(
      { status: "error", database: "error" },
      { status: 503 },
    );
  }
}
```

### Structured Logging

```typescript
// lib/logger.ts
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  prettyPrint: process.env.NODE_ENV === "development",
});

// Usage
logger.info("User created", { userId, email });
logger.error("PDF generation failed", { versionId, error });
```

---

## 12. Troubleshooting

### Common Issues

| Issue                     | Solution                                                     |
| ------------------------- | ------------------------------------------------------------ |
| Database connection fails | Check DATABASE_URL format, use pooled connection             |
| PDF export errors         | Verify Playwright Chromium installed, check content validity |
| Auth redirects loop       | Check BETTER_AUTH_URL matches deployment URL                 |
| Build fails               | Check postinstall script runs prisma generate                |

### Debug Commands

```bash
# Check database connection
pnpm prisma studio

# Test PDF generation locally
pnpm playwright test

# Check health endpoint
curl http://localhost:3000/api/health

# View logs
pnpm dev 2>&1 | grep -i error
```

---

## 13. Learning Resources

### Recommended Reading

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Better Auth Documentation](https://better-auth.com/docs)
- [Playwright Documentation](https://playwright.dev/)

### Internal References

- [API Reference](./06-API-Reference.md)
- [Deployment Guide](./07-Deployment-Guide.md)
- [Testing Strategy](./12-Testing-Strategy.md)

---

_Last Updated: February 2026_
