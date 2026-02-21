# Deployment Guide

> Complete deployment and operations guide for EasyResume

---

## 1. Infrastructure Overview

### Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                    VERCEL (Hobby)                    │
│                                                     │
│  ┌───────────────┐  ┌──────────────────────────┐    │
│  │  Static Files  │  │  Serverless Functions    │    │
│  │  (CDN Edge)    │  │  (Node.js 20)            │    │
│  │                │  │                          │    │
│  │  • HTML/CSS/JS │  │  • /api/auth/*           │    │
│  │  • Assets      │  │  • /api/export/*         │    │
│  │                │  │  • Server Actions        │    │
│  └───────────────┘  │  • @react-pdf/renderer   │    │
│                     └──────────┬───────────────┘    │
│                                │                    │
└────────────────────────────────│────────────────────┘
                                 │ PostgreSQL (SSL)
                                 ▼
                    ┌──────────────────────┐
                    │    NEON (Free Tier)   │
                    │                      │
                    │  • 512 MB storage     │
                    │  • Connection pooling │
                    │  • Scale-to-zero      │
                    │  • Auto-suspend 5min  │
                    └──────────────────────┘
```

---

## 2. Prerequisites

Before deployment, ensure you have:

- [ ] GitHub account with repository
- [ ] Vercel account (free Hobby plan)
- [ ] Neon account (free tier)
- [ ] Node.js 18+ locally
- [ ] Database migrations ready (`prisma db push`)

---

## 3. Database Setup (Neon)

### 3.1 Create Neon Project

1. Go to [neon.tech](https://neon.tech)
2. Sign up with GitHub OAuth
3. Click **"Create Project"**
4. Name: `easyresume`
5. Region: Closest to Vercel deployment (e.g., `us-east-1`)
6. PostgreSQL version: **16**

### 3.2 Get Connection String

Copy the **pooled connection string** (with `-pooler` in hostname):

```
postgresql://neondb_owner:password@ep-xxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
```

> **Important**: Use the pooled connection string for serverless environments.

### 3.3 Test Locally

```bash
# Set DATABASE_URL
echo 'DATABASE_URL="postgresql://...pooler...neon.tech/neondb?sslmode=require"' > .env.local

# Push schema
npx prisma db push

# Seed templates
npx prisma db seed

# Verify
npx prisma studio
```

---

## 4. Vercel Deployment

### 4.1 Import Project

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your `easyresume` repository
4. Vercel auto-detects **Next.js**

### 4.2 Configure Environment Variables

Add these in Vercel dashboard → Project → Settings → Environment Variables:

| Variable              | Value                         | Notes               |
| --------------------- | ----------------------------- | ------------------- |
| `DATABASE_URL`        | Pooled Neon connection string | Required            |
| `BETTER_AUTH_SECRET`  | 64-char random string         | Generate below      |
| `BETTER_AUTH_URL`     | `https://your-app.vercel.app` | Update after deploy |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` | Update after deploy |

**Generate auth secret:**

```bash
openssl rand -base64 48
```

### 4.3 Build Settings

Verify these settings:

| Setting          | Value         |
| ---------------- | ------------- |
| Framework Preset | Next.js       |
| Build Command    | `next build`  |
| Output Directory | `.next`       |
| Install Command  | `npm install` |
| Node.js Version  | 20.x          |

### 4.4 Deploy

Click **"Deploy"** and wait ~2 minutes.

---

## 5. Post-Deploy Setup

### 5.1 Update Auth URLs

After first deploy:

1. Go to Vercel dashboard → Project → Settings → Environment Variables
2. Update `BETTER_AUTH_URL` with actual URL
3. Update `NEXT_PUBLIC_APP_URL` with actual URL
4. Redeploy (Deployments tab → latest → Redeploy)

### 5.2 Verify Deployment

**Checklist:**

- [ ] Landing page loads at `https://your-app.vercel.app`
- [ ] Register new account
- [ ] Login works
- [ ] Create resume
- [ ] Editor loads
- [ ] Preview renders
- [ ] Export PDF works
- [ ] Autosave persists

### 5.3 Custom Domain (Optional)

1. Settings → Domains → Add domain
2. Follow DNS instructions (A record or CNAME)
3. Update auth URLs to custom domain
4. Redeploy

---

## 6. Environment Variables Reference

| Variable              | Required | Example                       | Where Used     |
| --------------------- | -------- | ----------------------------- | -------------- |
| `DATABASE_URL`        | ✅       | Pooled Neon connection string | Prisma         |
| `BETTER_AUTH_SECRET`  | ✅       | 64-char random string         | Auth           |
| `BETTER_AUTH_URL`     | ✅       | `https://app.vercel.app`      | Auth redirects |
| `NEXT_PUBLIC_APP_URL` | ✅       | `https://app.vercel.app`      | Client-side    |
| `NODE_ENV`            | Auto     | `production`                  | Vercel sets    |

---

## 7. Cost Breakdown

| Service    | Plan  | Monthly Cost | Limits                             |
| ---------- | ----- | ------------ | ---------------------------------- |
| **Vercel** | Hobby | $0           | 100GB bandwidth, 1M function calls |
| **Neon**   | Free  | $0           | 512MB storage, 100 CU-hours        |
| **Total**  |       | **$0**       | Handles ~1,000 users               |

### Upgrade Triggers

| Trigger            | Upgrade To               |
| ------------------ | ------------------------ |
| DB > 512 MB        | Neon Launch ($19/mo)     |
| > 100GB bandwidth  | Vercel Pro ($20/mo)      |
| > 100 CU-hours     | Neon Launch ($19/mo)     |
| Team collaboration | Vercel Pro ($20/user/mo) |

---

## 8. CI/CD Pipeline

### 8.1 Automatic Deployments

Push to `main` → Vercel builds → Production (~2 min)

### 8.2 Preview Deployments

Every PR gets a unique preview URL automatically.

### 8.3 Manual Deployments

```bash
# Deploy specific branch
vercel --prod
```

---

## 9. Monitoring & Observability

### 9.1 Health Check

```bash
# Test health endpoint
curl https://your-app.vercel.app/api/health
```

Response:

```json
{
  "status": "ok",
  "timestamp": "2026-02-20T00:00:00.000Z",
  "database": "connected"
}
```

### 9.2 Logging

View logs in Vercel dashboard → Functions → Function Logs

### 9.3 Error Tracking

Set up Sentry for error tracking (optional):

```bash
pnpm add @sentry/nextjs
```

Configure in `sentry.client.config.ts` and `sentry.server.config.ts`.

---

## 10. Troubleshooting

### Build Fails: "Cannot find module '@prisma/client'"

Add to build command in Vercel:

```
prisma generate && next build
```

### Database Connection Timeout

- Verify `DATABASE_URL` uses `-pooler` hostname
- Check `sslmode=require` in connection string
- Neon may suspend after 5 min inactivity (cold start ~1-2s)

### "BETTER_AUTH_URL mismatch"

1. Ensure `BETTER_AUTH_URL` matches actual deployment URL exactly
2. Update if using custom domain
3. Redeploy after changes

### PDF Export Fails

1. Check Vercel function logs
2. Verify resume content is valid JSON
3. Verify templates exist in database (seed data)

### "Module not found: pg"

Ensure `pg` is in `dependencies` (not `devDependencies`):

```json
"dependencies": {
  "pg": "^8.18.0"
}
```

---

## 11. Backup & Recovery

### 11.1 Database Backups

Neon provides automatic daily backups. Access via Neon dashboard.

### 11.2 Manual Backup

```bash
# Export database
pg_dump $DATABASE_URL > backup.sql

# Import database
psql $DATABASE_URL < backup.sql
```

### 11.3 Rollback

Vercel automatically keeps deployment history. Redeploy previous version from Deployments tab.

---

## 12. Security Checklist

- [ ] `BETTER_AUTH_SECRET` is 64+ characters
- [ ] `NODE_ENV` is `production`
- [ ] Security headers enabled
- [ ] Rate limiting configured
- [ ] Database connection uses SSL
- [ ] No secrets in client bundle

---

## 13. Performance Optimization

### 13.1 Caching Strategy

- Static assets: Vercel CDN
- API responses: No cache (user-specific)
- Templates: Static, cached at build time

### 13.2 Edge Functions

For global performance, consider:

- Edge middleware for auth
- Edge config for static pages

### 13.3 Database Optimization

- Indexes on foreign keys
- Select only needed fields
- Connection pooling (automatic with Neon)

---

## 14. Disaster Recovery

### 14.1 Service Outage

1. Check Vercel status (vercel-status.com)
2. Check Neon status (status.neon.tech)
3. Review function logs
4. Contact support if needed

### 14.2 Data Recovery

1. Access Neon dashboard
2. Restore from automatic backup
3. Verify data integrity

---

_Last Updated: February 2026_
