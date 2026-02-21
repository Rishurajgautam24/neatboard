# 12 — Testing Strategy

> Testing approach, coverage requirements, and test patterns for NeatBoard. Follows the same philosophy as EasyResume: pragmatic, fast, and focused on what breaks in production.

---

## 1. Testing Philosophy

| Principle | Meaning |
|-----------|---------|
| **Test behavior, not implementation** | Test what users experience, not internal function calls |
| **Integration > Unit for services** | Service layer tests use a real test DB (or in-memory) |
| **E2E for critical flows** | The 5–6 flows that, if broken, destroy the product |
| **Fast CI** | Full test suite < 3 minutes on CI |
| **No mocking DB in service tests** | Use a real test PostgreSQL instance seeded per test |

---

## 2. Test Stack

| Layer | Tool |
|-------|------|
| Unit tests | Vitest |
| Service/Integration tests | Vitest + Prisma test DB |
| API route tests | Vitest + `next-test-api-route-handler` |
| E2E tests | Playwright (existing pattern in EasyResume) |
| Component tests | Not required for MVP (move fast) |

---

## 3. Test Coverage Requirements

| Layer | Coverage Target | Rationale |
|-------|---------------|-----------|
| Utility functions (normalizer, dedup hash, scoring) | 100% | Pure functions, trivial to test |
| Service layer (job, application, referral) | 80%+ | Core business logic |
| API route handlers | 60%+ | Integration tested via E2E |
| React components | Skipped (MVP) | Ship fast, add later |
| Scraper adapters | 70%+ (with mocked HTTP) | Fragile — test normalization heavily |

---

## 4. Unit Tests

### 4.1 Normalizer Tests

```typescript
// src/modules/job/__tests__/normalizer.test.ts

describe('normalizeEmploymentType', () => {
  it('maps "Full-time" → FULL_TIME', () => {
    expect(normalizeEmploymentType('Full-time')).toBe('FULL_TIME')
  })
  it('maps "Internship" → INTERNSHIP', () => {
    expect(normalizeEmploymentType('Internship')).toBe('INTERNSHIP')
  })
  it('returns null for unknown type', () => {
    expect(normalizeEmploymentType('Gig')).toBeNull()
  })
})

describe('normalizeLocationType', () => {
  it('detects remote from location string', () => {
    expect(normalizeLocationType('Remote - US')).toBe('REMOTE')
    expect(normalizeLocationType('Hybrid, NYC')).toBe('HYBRID')
    expect(normalizeLocationType('San Francisco, CA')).toBe('ONSITE')
  })
})

describe('normalizeExperienceLevel', () => {
  it('classifies senior from title', () => {
    expect(normalizeExperienceLevel('Senior Software Engineer')).toBe('SENIOR')
    expect(normalizeExperienceLevel('Staff Engineer')).toBe('SENIOR')
    expect(normalizeExperienceLevel('Engineering Intern')).toBe('ENTRY')
    expect(normalizeExperienceLevel('Product Manager')).toBe('MID')
  })
})
```

### 4.2 Deduplication Hash Tests

```typescript
// src/modules/job/__tests__/dedup.test.ts

describe('generateJobHash', () => {
  it('produces consistent hash for same inputs', () => {
    const h1 = generateJobHash('Software Engineer', 'cmp_123', 'New York')
    const h2 = generateJobHash('Software Engineer', 'cmp_123', 'New York')
    expect(h1).toBe(h2)
  })

  it('is case insensitive', () => {
    const h1 = generateJobHash('Software Engineer', 'cmp_123', 'new york')
    const h2 = generateJobHash('software engineer', 'cmp_123', 'New York')
    expect(h1).toBe(h2)
  })

  it('produces different hash for different company', () => {
    const h1 = generateJobHash('Software Engineer', 'cmp_123', 'New York')
    const h2 = generateJobHash('Software Engineer', 'cmp_456', 'New York')
    expect(h1).not.toBe(h2)
  })
})
```

### 4.3 Matching Score Tests

```typescript
// src/modules/referral/__tests__/matching.test.ts

describe('scoreMatch', () => {
  const referrer: ReferrerCriteria = {
    targetSkills: ['React', 'TypeScript', 'AWS'],
    minExperience: 3,
    maxExperience: 7,
    monthlyLimit: 5,
    referralsThisMonth: 0,
  }

  it('scores 100 for perfect skill + experience match', () => {
    const candidate = { userId: 'u1', skills: ['React', 'TypeScript', 'AWS'], yearsExperience: 5 }
    expect(scoreMatch(referrer, candidate)).toBe(100)
  })

  it('scores 70 for skill match only (no experience)', () => {
    const candidate = { userId: 'u1', skills: ['React', 'TypeScript', 'AWS'], yearsExperience: null }
    expect(scoreMatch(referrer, candidate)).toBe(70)
  })

  it('scores 0 for no skill match', () => {
    const candidate = { userId: 'u1', skills: ['Python', 'Django'], yearsExperience: 5 }
    expect(scoreMatch(referrer, candidate)).toBe(30) // experience match only
  })

  it('gives partial experience credit for 1 year outside range', () => {
    const candidate = { userId: 'u1', skills: [], yearsExperience: 8 } // max is 7
    expect(scoreMatch(referrer, candidate)).toBe(15)
  })
})
```

---

## 5. Service / Integration Tests

Tests run against a dedicated test database (seeded fresh per test suite).

```typescript
// src/modules/job/__tests__/job.service.test.ts

beforeAll(async () => {
  await prisma.$executeRaw`TRUNCATE jobs, companies, saved_jobs CASCADE`
  // seed test company
  testCompany = await prisma.company.create({
    data: { name: 'Acme', slug: 'acme', atsType: 'GREENHOUSE', isActive: true }
  })
})

describe('searchJobs', () => {
  beforeEach(async () => {
    await seedTestJobs(testCompany.id)   // insert 50 test jobs with known data
  })

  it('returns paginated jobs', async () => {
    const result = await jobService.searchJobs({}, undefined)
    expect(result.jobs.length).toBe(20)   // default page size
    expect(result.total).toBeGreaterThan(20)
  })

  it('filters by employment type', async () => {
    const result = await jobService.searchJobs({ type: 'FULL_TIME' }, undefined)
    result.jobs.forEach(j => expect(j.employmentType).toBe('FULL_TIME'))
  })

  it('returns isSaved = true for authenticated user with saved job', async () => {
    await prisma.savedJob.create({ data: { userId: testUser.id, jobId: testJob.id } })
    const result = await jobService.searchJobs({}, testUser.id)
    const found = result.jobs.find(j => j.id === testJob.id)
    expect(found?.isSaved).toBe(true)
  })
})
```

```typescript
// src/modules/application/__tests__/application.service.test.ts

describe('createApplication', () => {
  it('creates application with APPLIED stage', async () => {
    const app = await applicationService.createApplication(testUser.id, { jobId: testJob.id })
    expect(app.stage).toBe('APPLIED')
    expect(app.job?.id).toBe(testJob.id)
  })

  it('throws CONFLICT if job already tracked', async () => {
    await applicationService.createApplication(testUser.id, { jobId: testJob.id })
    await expect(
      applicationService.createApplication(testUser.id, { jobId: testJob.id })
    ).rejects.toThrow('CONFLICT')
  })
})

describe('updateApplicationStage', () => {
  it('records stage history on change', async () => {
    const app = await applicationService.createApplication(testUser.id, { jobId: testJob.id })
    await applicationService.updateApplication(testUser.id, app.id, { stage: 'PHONE_SCREEN' })

    const history = await applicationService.getStageHistory(testUser.id, app.id)
    expect(history).toHaveLength(1)
    expect(history[0].fromStage).toBe('APPLIED')
    expect(history[0].toStage).toBe('PHONE_SCREEN')
  })
})
```

---

## 6. Scraper Adapter Tests (HTTP Mocked)

```typescript
// scraper-worker/src/adapters/__tests__/greenhouse.adapter.test.ts
import { vi } from 'vitest'
import axios from 'axios'

vi.mock('axios')

describe('GreenhouseAdapter.fetchJobs', () => {
  it('fetches and maps jobs correctly', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: {
        jobs: [
          {
            id: 12345,
            title: 'Software Engineer',
            location: { name: 'Remote' },
            departments: [{ name: 'Engineering' }],
            content: '<p>We are looking for...</p>',
            updated_at: '2026-02-10T12:00:00Z',
            absolute_url: 'https://boards.greenhouse.io/acme/jobs/12345',
          }
        ]
      }
    })

    const adapter = new GreenhouseAdapter()
    const jobs = await adapter.fetchJobs({ atsIdentifier: 'acme' } as Company)

    expect(jobs).toHaveLength(1)
    expect(jobs[0].externalId).toBe('12345')
    expect(jobs[0].title).toBe('Software Engineer')
    expect(jobs[0].location).toBe('Remote')
    expect(jobs[0].description).toContain('We are looking for')   // HTML stripped
    expect(jobs[0].description).not.toContain('<p>')
  })
})
```

---

## 7. E2E Tests (Playwright)

Critical flows covered with E2E tests. **Must pass before production deploy.**

### 7.1 Job Discovery Flow

```typescript
// tests/e2e/board-jobs.test.ts
test('can browse and search jobs', async ({ page }) => {
  await page.goto('/board/jobs')
  await expect(page.getByTestId('job-card')).toHaveCount(20)

  await page.getByTestId('job-search-input').fill('engineer')
  await page.getByTestId('job-search-submit').click()

  await expect(page.getByTestId('job-card')).not.toHaveCount(0)
  await expect(page.getByTestId('search-results-header')).toContainText('engineer')
})
```

### 7.2 Save Job Flow

```typescript
test('authenticated user can save and unsave a job', async ({ page }) => {
  await loginAsTestUser(page)
  await page.goto('/board/jobs')

  const firstCard = page.getByTestId('job-card').first()
  await firstCard.getByTestId('save-job-button').click()
  await expect(firstCard.getByTestId('save-job-button')).toHaveAttribute('data-saved', 'true')

  await page.goto('/board/saved')
  await expect(page.getByTestId('job-card')).toHaveCount(1)

  // Unsave
  await page.getByTestId('save-job-button').click()
  await expect(page.getByTestId('empty-saved')).toBeVisible()
})
```

### 7.3 Application Tracker Flow

```typescript
test('can add job to tracker and move through stages', async ({ page }) => {
  await loginAsTestUser(page)
  await page.goto('/board/jobs')

  await page.getByTestId('job-card').first().click()
  await page.getByTestId('add-to-tracker-button').click()

  await page.goto('/board/tracker')
  await expect(page.getByTestId('kanban-column-APPLIED').getByTestId('application-card')).toHaveCount(1)

  // Move to Phone Screen
  await page.getByTestId('application-card').first().click()
  await page.getByTestId('stage-select').selectOption('PHONE_SCREEN')
  await page.goto('/board/tracker')

  await expect(page.getByTestId('kanban-column-PHONE_SCREEN').getByTestId('application-card')).toHaveCount(1)
})
```

### 7.4 Domain Restriction Flow

```typescript
test('unauthorized domain is blocked from board', async ({ page }) => {
  await loginAsUser(page, { email: 'user@notallowed.com' })
  await page.goto('/board/jobs')
  await expect(page).toHaveURL('/board/access-denied')
  await expect(page.getByTestId('access-denied-message')).toBeVisible()
})
```

### 7.5 Referral Request Flow (Phase 2)

```typescript
test('free candidate can pay and send referral request', async ({ page }) => {
  await loginAsTestCandidate(page)
  await page.goto('/board/referrals')

  await page.getByTestId('referrer-card').first().click()
  await page.getByTestId('request-referral-button').click()

  // Payment required for free user
  await expect(page.getByTestId('payment-modal')).toBeVisible()

  // Mock Stripe — use Stripe test mode
  await page.getByTestId('stripe-pay-button').click()
  // ... Stripe test checkout ...

  await page.goto('/board/referrals/my-requests')
  await expect(page.getByTestId('referral-request-card')).toHaveCount(1)
  await expect(page.getByTestId('referral-status')).toContainText('Pending')
})
```

---

## 8. Test Data Patterns

### Test Database Setup

Separate Neon branch used for tests (`test` branch):

```
# .env.test
DATABASE_URL="postgresql://...test-branch-connection..."
```

Tests run with `NODE_ENV=test` which uses the test database.

### Seed Helpers

```typescript
// tests/fixtures/seed.ts
export async function seedTestCompany() { ... }
export async function seedTestJobs(companyId: string, count = 50) { ... }
export async function seedTestUser(role: 'CANDIDATE' | 'REFERRER' | 'ADMIN') { ... }
export async function seedReferrerProfile(userId: string) { ... }
export async function loginAsTestUser(page: Page) { ... }
```

---

## 9. Test Scripts

```json
// package.json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:unit": "vitest run src/**/__tests__/*.test.ts",
    "test:integration": "DATABASE_URL=$TEST_DATABASE_URL vitest run src/**/__tests__/*.service.test.ts",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "type-check": "tsc --noEmit"
  }
}
```

---

## 10. What We Don't Test (MVP Scope)

| Area | Why Skipped |
|------|-------------|
| React component unit tests | Too slow to write; E2E covers behavior |
| CSS / visual regression | Not worth investment at MVP |
| Stripe E2E full loop | Use Stripe's own test mode; webhook tested via unit test |
| Email delivery | Verify template renders; don't assert actual delivery |
| Load / performance tests | Manual Locust/k6 run before launch (not in CI) |
