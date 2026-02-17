# 11 — Environment & DevOps

> Local development, environment variables, Docker, CI/CD, and deployment.

---

## 1. Local Development Setup

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 20+ | Runtime |
| pnpm | 9+ | Package manager |
| Docker | Latest | Local PostgreSQL |
| Git | Latest | Version control |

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

---

## 2. Environment Variables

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

### Variable Rules

| Rule | Detail |
|------|--------|
| `NEXT_PUBLIC_*` prefix | Exposed to client bundle |
| No prefix | Server-only, never leaked to client |
| Secrets | Never committed; `.env.local` is gitignored |
| Production | Set via Railway/Render dashboard |

---

## 3. Docker Compose (Local Dev)

### `docker-compose.yml`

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

## 4. Production Dockerfile

```dockerfile
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

# ─── Dependencies ───
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# ─── Builder ───
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm prisma generate
RUN pnpm build

# ─── Runner ───
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

# Install Playwright Chromium for PDF export
RUN npx playwright install chromium --with-deps

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

---

## 5. Package.json Scripts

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

## 6. Next.js Configuration

### `next.config.ts`

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',          // Required for Docker deployment
  serverExternalPackages: ['playwright'],  // Playwright not bundled
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',      // For large resume content
    },
  },
};

export default nextConfig;
```

---

## 7. Deployment (Railway)

### Setup Steps

1. Connect GitHub repo to Railway
2. Add PostgreSQL service (or use Neon as external DB)
3. Set environment variables in Railway dashboard
4. Railway auto-detects Dockerfile and builds
5. Deploy on push to `main` branch

### Environment Variables (Production)

```
DATABASE_URL=postgresql://...@neon.tech/easyresume
BETTER_AUTH_SECRET=<random-64-char-string>
BETTER_AUTH_URL=https://easyresume.up.railway.app
NEXT_PUBLIC_APP_URL=https://easyresume.up.railway.app
NODE_ENV=production
```

### Deploy Checklist

- [ ] All env vars set in Railway dashboard
- [ ] `prisma migrate deploy` runs on deploy (add to Dockerfile or Railway start command)
- [ ] Health check passes (`/api/health`)
- [ ] Playwright Chromium installed in container
- [ ] HTTPS enabled (Railway handles this)

---

## 8. Git Strategy

| Branch | Purpose | Merges To |
|--------|---------|-----------|
| `main` | Production-ready code | — |
| `dev` | Integration branch | `main` |
| `feat/*` | Feature branches | `dev` |
| `fix/*` | Bug fixes | `dev` or `main` |

### Commit Convention

```
feat: add resume CRUD endpoints
fix: prevent master version deletion
chore: update dependencies
refactor: extract editor state logic
docs: update API contracts
```

---

## 9. CI Pipeline (GitHub Actions — Post-MVP)

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm type-check
      - run: pnpm build
```

---

## 10. Monitoring & Observability

| Tool | Purpose | When to Add |
|------|---------|-------------|
| `/api/health` | Uptime monitoring | Phase 0 |
| Pino (structured logging) | Request/error logs | Phase 1 |
| Sentry | Error tracking | Phase 1 |
| Railway logs | Server output | Automatic |
| Lighthouse | Performance audits | Phase 9 |
