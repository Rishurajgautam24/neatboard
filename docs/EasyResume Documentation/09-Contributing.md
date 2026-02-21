# Contributing Guide

> How to contribute to EasyResume

---

## 1. Welcome

Thank you for your interest in contributing to EasyResume! This guide will help you get started with development setup, coding standards, and the contribution process.

---

## 2. Getting Started

### 2.1 Prerequisites

Before contributing, ensure you have:

| Tool    | Version | Purpose         |
| ------- | ------- | --------------- |
| Node.js | 20+     | Runtime         |
| pnpm    | 9+      | Package manager |
| Docker  | Latest  | Local database  |
| Git     | Latest  | Version control |
| VS Code | Latest  | Recommended IDE |

### 2.2 Setup Development Environment

```bash
# 1. Fork the repository
# Click "Fork" on GitHub

# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/EasyResume.git
cd EasyResume

# 3. Install dependencies
pnpm install

# 4. Start local database
docker compose up -d

# 5. Copy environment file
cp .env.example .env.local

# 6. Generate Prisma client
npx prisma generate

# 7. Push database schema
npx prisma db push

# 8. Seed database
npx prisma db seed

# 9. Start development server
pnpm dev
```

### 2.3 Create Feature Branch

```bash
# Create feature branch
git checkout -b feat/your-feature-name

# Or bugfix branch
git checkout - fix/bug-description

# Push to remote
git push -u origin feat/your-feature-name
```

---

## 3. Code Standards

### 3.1 TypeScript

- Use strict TypeScript mode
- Avoid `any` type
- Use proper type annotations
- Export types when shared

```typescript
// Good
interface ResumeVersion {
  id: string;
  title: string;
}

// Avoid
const data: any = getData();
```

### 3.2 React/Next.js

- Use Server Components where possible
- Use proper component patterns
- Follow React hooks rules
- Memoize expensive computations

```typescript
// Good - Server Component
async function Dashboard() {
  const data = await getData();
  return <DashboardView data={data} />;
}

// Good - Client Component with 'use client'
'use client';
function Editor() {
  const [content, setContent] = useState('');
  return <EditorInput value={content} onChange={setContent} />;
}
```

### 3.3 Naming Conventions

| Type       | Convention                   | Example               |
| ---------- | ---------------------------- | --------------------- |
| Components | PascalCase                   | `ResumeEditor.tsx`    |
| Functions  | camelCase                    | `createResume()`      |
| Variables  | camelCase                    | `isLoading`           |
| Constants  | SCREAMING_SNAKE_CASE         | `MAX_FILE_SIZE`       |
| Files      | kebab-case                   | `resume-service.ts`   |
| Branches   | feat/fix/cleanup/description | `feat/add-export-pdf` |

### 3.4 File Organization

```
src/
├── modules/           # Domain modules (auth, resume, version, etc.)
│   ├── auth/
│   │   ├── auth.service.ts
│   │   └── __tests__/
│   │       └── auth.service.test.ts
│   └── resume/
│       └── resume.service.ts
│
├── components/        # Shared UI components
│   ├── ui/           # Base components
│   └── editor/       # Feature components
│
├── store/            # Zustand stores
├── hooks/            # Custom hooks
├── actions/          # Server Actions
└── lib/              # Utilities
```

---

## 4. Commit Messages

### 4.1 Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### 4.2 Types

| Type       | Description                         |
| ---------- | ----------------------------------- |
| `feat`     | New feature                         |
| `fix`      | Bug fix                             |
| `docs`     | Documentation changes               |
| `style`    | Code style (formatting, semicolons) |
| `refactor` | Code refactoring                    |
| `test`     | Adding/updating tests               |
| `chore`    | Maintenance, dependencies           |

### 4.3 Examples

```bash
# Feature
feat(resume): add version cloning functionality

# Bug fix
fix(export): resolve PDF generation timeout issue

# Documentation
docs(api): update endpoint response schema

# Refactor
refactor(editor): simplify state management
```

### 4.4 Rules

- Use imperative mood ("add" not "added")
- Keep subject under 50 characters
- Capitalize subject
- Don't end with period
- Reference issues in footer

---

## 5. Pull Request Process

### 5.1 Before Submitting

- [ ] Code follows style guide
- [ ] Tests pass locally
- [ ] No console errors
- [ ] Documentation updated
- [ ] Commit messages are clear

### 5.2 Creating PR

1. Push your branch
2. Open Pull Request on GitHub
3. Fill out PR template:
   - **Description**: What and why
   - **Changes**: What you modified
   - **Testing**: How you tested
   - **Screenshots**: If UI changes

### 5.3 PR Review

- Address reviewer feedback
- Keep changes focused
- Don't mix refactoring with features
- Update PR if scope changes

### 5.4 Merging

- Squash commits if needed
- Delete branch after merge
- Verify in staging if available

---

## 6. Testing

### 6.1 Running Tests

```bash
# Run all tests
pnpm vitest

# Run with coverage
pnpm vitest --coverage

# Run E2E tests
pnpm playwright test

# Run specific file
pnpm vitest run src/modules/keyword/__tests__/keyword.test.ts
```

### 6.2 Writing Tests

**Unit Tests:**

```typescript
describe("keyword.service", () => {
  it("normalizes text correctly", () => {
    expect(normalize("Hello World")).toBe("hello world");
  });
});
```

**Integration Tests:**

```typescript
describe("resume.service", () => {
  it("creates resume with master version", async () => {
    const resume = await createResume(userId, "Test");
    expect(resume.versions).toHaveLength(1);
  });
});
```

### 6.3 Test Coverage Targets

| Layer       | Target                    |
| ----------- | ------------------------- |
| Unit tests  | Core logic, utilities     |
| Integration | API routes, DB operations |
| E2E         | Critical user flows       |

---

## 7. Documentation

### 7.1 Code Documentation

- Add JSDoc for complex functions
- Document API routes
- Explain non-obvious code

```typescript
/**
 * Analyzes job description keywords against resume content.
 * @param jobDescription - Raw JD text
 * @param resumeText - Flattened resume content
 * @returns Match analysis with score
 */
function analyzeKeywords(
  jobDescription: string,
  resumeText: string,
): KeywordAnalysis {
  // ...
}
```

### 7.2 Updating Docs

- Update relevant docs when adding features
- Keep README and guides current
- Add migration notes if breaking

---

## 8. Issues & Bugs

### 8.1 Reporting Bugs

Use GitHub Issues with template:

- **Bug Description**: Clear, concise
- **Steps to Reproduce**: Numbered list
- **Expected Behavior**: What should happen
- **Actual Behavior**: What actually happens
- **Screenshots**: If applicable
- **Environment**: Browser, OS, etc.

### 8.2 Feature Requests

Use GitHub Issues with template:

- **Feature Description**: What you want
- **Problem**: Why you need it
- **Proposed Solution**: How it should work
- **Alternatives**: Other solutions considered

---

## 9. Code of Conduct

### 9.1 Our Pledge

We are committed to providing a welcoming environment for everyone.

### 9.2 Standards

- Be respectful and inclusive
- Welcome newcomers
- Accept constructive criticism gracefully
- Focus on what's best for the community

### 9.3 Enforcement

Report issues to maintainers. All complaints will be reviewed and addressed appropriately.

---

## 10. Getting Help

- **Discord**: Join our community
- **GitHub Discussions**: Ask questions
- **Issues**: Report bugs
- **Email**: For sensitive issues

---

## 11. Recognition

Contributors will be recognized in:

- README contributors section
- Release notes
- GitHub profile

---

_Thank you for contributing to EasyResume!_
