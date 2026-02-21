# Deployment Guide

> Complete deployment and DevOps documentation for NeatBoard.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         VERCEL                                      │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                   Next.js Application                         │  │
│  │  - Serverless functions                                      │  │
│  │  - Static assets                                             │  │
│  │  - Edge middleware                                          │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
   ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
   │ PostgreSQL  │     │    Redis    │     │     S3      │
   │  (Neon)    │     │  (Upstash)  │     │   (Blob)    │
   └─────────────┘     └─────────────┘     └─────────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   EXTERNAL      │
                    │   SERVICES      │
                    │ - Stripe        │
                    │ - Resend       │
                    │ - Google OAuth  │
                    └─────────────────┘
```

---

## 2. Environments

| Environment | URL                   | Purpose                |
| ----------- | --------------------- | ---------------------- |
| Development | localhost:3000        | Local development      |
| Preview     | preview.neatboard.com | PR preview deployments |
| Staging     | staging.neatboard.com | Pre-production testing |
| Production  | neatboard.com         | Live application       |

---

## 3. Hosting (Vercel)

### 3.1 Setup

1. Connect GitHub repository to Vercel
2. Configure environment variables
3. Deploy

### 3.2 Environment Variables

```bash
# Required
DATABASE_URL="postgresql://..."
AUTH_SECRET="..."
AUTH_TRUST_HOST=true

# OAuth
AUTH_GOOGLE_ID="..."
AUTH_GOOGLE_SECRET="..."

# Payments
STRIPE_SECRET_KEY="sk_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email
RESEND_API_KEY="re_..."

# Internal
INTERNAL_API_SECRET="..."
```

### 3.3 Build Settings

```json
{
  "Framework Preset": "Next.js",
  "Build Command": "next build",
  "Output Directory": ".next",
  "Install Command": "pnpm install"
}
```

---

## 4. Database (Neon)

### 4.1 Setup

1. Create project at [neon.tech](https://neon.tech)
2. Create production branch
3. Copy connection string

### 4.2 Connection Pooling

NeatBoard uses PgBouncer for connection pooling:

```
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/neatboard?pgbouncer=true"
```

### 4.3 Migrations

```bash
# Run migrations in production
pnpm prisma migrate deploy
```

---

## 5. Caching (Upstash Redis)

### 5.1 Setup

1. Create database at [upstash.com](https://upstash.com)
2. Copy REST URL and token

### 5.2 Environment Variables

```bash
UPSTASH_REDIS_REST_URL="https://xxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="..."
```

---

## 6. Authentication

### 6.1 Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth credentials
3. Add authorized redirect URIs:
   - `https://neatboard.com/api/auth/callback/google`
   - `https://staging.neatboard.com/api/auth/callback/google`
4. Add authorized JavaScript origins:
   - `https://neatboard.com`
   - `https://staging.neatboard.com`

### 6.2 Auth Secret

Generate a secure secret:

```bash
openssl rand -base64 32
```

---

## 7. Payments (Stripe)

### 7.1 Setup

1. Create account at [stripe.com](https://stripe.com)
2. Get API keys (test and live)
3. Configure webhook endpoints

### 7.2 Webhooks

Add webhook endpoint: `https://neatboard.com/api/webhooks/stripe`

Events to listen for:

- `checkout.session.completed`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

### 7.3 Secrets

```bash
STRIPE_SECRET_KEY="sk_test_..."      # Secret key
STRIPE_WEBHOOK_SECRET="whsec_..."    # Webhook secret
STRIPE_PUBLISHABLE_KEY="pk_test_..." # Publishable key (client)
```

---

## 8. Email (Resend)

### 8.1 Setup

1. Create account at [resend.com](https://resend.com)
2. Add API key
3. Verify sender domain

### 8.2 Environment Variables

```bash
RESEND_API_KEY="re_..."
```

---

## 9. Deployment Process

### 9.1 Production Deployment

```bash
# Merge to main branch
git checkout main
git merge feature/your-feature

# Push to trigger deployment
git push origin main

# Vercel automatically deploys
```

### 9.2 Rollback

```bash
# In Vercel dashboard
# 1. Go to Deployments
# 2. Find last working deployment
# 3. Click "Promote to Production"
```

---

## 10. Monitoring

### 10.1 Vercel Analytics

Built-in analytics at `vercel.com/dashboard/[project]/analytics`

### 10.2 Error Tracking

Errors are tracked via Vercel Edge Functions.

### 10.3 Uptime

Set up uptime checks at statuspage.io or similar.

---

## 11. Security

### 11.1 Security Headers

Configured in `next.config.ts`:

```typescript
headers: [
  {
    source: "/(.*)",
    headers: [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "origin-when-cross-origin" },
    ],
  },
];
```

### 11.2 Environment Security

- Never commit secrets to git
- Use Vercel environment variables
- Rotate secrets periodically

---

## 12. Backup & Recovery

### 12.1 Database Backups

Neon provides automatic daily backups. Point-in-time recovery available.

### 12.2 Manual Backup

```bash
# Export database
pg_dump $DATABASE_URL > backup.sql
```

---

## 13. Troubleshooting

### 13.1 Deployment Failed

1. Check build logs in Vercel dashboard
2. Common issues:
   - Missing environment variables
   - TypeScript errors
   - Prisma generation failure

### 13.2 Database Connection Error

1. Verify DATABASE_URL is set
2. Check Neon dashboard for connection issues
3. Verify IP allowlist (if configured)

### 13.3 OAuth Not Working

1. Verify redirect URIs in Google Console
2. Check AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET
3. Review auth logs in dashboard

---

## Related Documentation

- [Developer Setup](./06-guides/developer-setup.md)
- [Technical Architecture](./03-technical/architecture.md)
- [API Documentation](./04-api/overview.md)
