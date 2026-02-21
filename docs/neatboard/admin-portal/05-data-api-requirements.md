# 05 — Admin Portal: Data & API Requirements

> Database extensions, API contracts, aggregation queries, and caching strategy for the Admin Portal.

---

## 1. Database Extensions

### 1.1 New Models Required

#### AuditLog

Tracks all admin actions for accountability and traceability.

```prisma
model AuditLog {
  id          String   @id @default(cuid())
  adminId     String                    // admin user who performed the action
  action      AuditAction               // enum of action types
  targetType  String                    // "user", "company", "referrer", "domain", etc.
  targetId    String?                   // ID of the affected entity
  details     Json?                     // flexible payload (old value, new value, reason)
  ipAddress   String?
  createdAt   DateTime @default(now())

  admin       User     @relation("AdminActions", fields: [adminId], references: [id])

  @@index([adminId])
  @@index([action])
  @@index([targetType, targetId])
  @@index([createdAt])
  @@map("audit_logs")
}

enum AuditAction {
  USER_ROLE_CHANGE
  USER_DEACTIVATE
  USER_REACTIVATE
  USER_SUBSCRIPTION_CHANGE
  COMPANY_CREATE
  COMPANY_UPDATE
  COMPANY_TOGGLE_ACTIVE
  REFERRER_VERIFY
  REFERRER_REJECT
  REFERRER_TOGGLE_ACTIVE
  DOMAIN_ADD
  DOMAIN_REMOVE
  DOMAIN_TOGGLE
  SCRAPE_MANUAL_TRIGGER
  REFUND_PROCESS
  CONFIG_UPDATE
  ADMIN_ROLE_GRANT
  ADMIN_ROLE_REVOKE
}
```

#### PlatformConfig

Stores tunable platform settings that can be modified from the admin UI.

```prisma
model PlatformConfig {
  id          String   @id @default(cuid())
  key         String   @unique           // e.g., "referral_price_per_request"
  value       String                     // stored as string, parsed by consumer
  type        ConfigType                 // STRING, NUMBER, BOOLEAN, JSON
  label       String                     // human-readable label
  description String?                    // help text
  updatedAt   DateTime @updatedAt
  updatedBy   String?                    // admin user ID who last changed it

  @@map("platform_config")
}

enum ConfigType {
  STRING
  NUMBER
  BOOLEAN
  JSON
}
```

#### AdminNotification

Admin-facing alerts for issues requiring attention.

```prisma
model AdminNotification {
  id          String              @id @default(cuid())
  type        AdminNotificationType
  title       String
  message     String
  severity    NotificationSeverity @default(INFO)
  actionUrl   String?             // link to relevant admin page
  isRead      Boolean             @default(false)
  readBy      String?             // admin user ID who dismissed it
  createdAt   DateTime            @default(now())
  readAt      DateTime?

  @@index([isRead])
  @@index([createdAt])
  @@map("admin_notifications")
}

enum AdminNotificationType {
  SCRAPE_FAILURE
  PENDING_VERIFICATION
  PAYMENT_DISPUTE
  STALE_JOBS
  SYSTEM_ERROR
}

enum NotificationSeverity {
  INFO
  WARNING
  ERROR
  CRITICAL
}
```

### 1.2 User Model Extension

```prisma
model User {
  // ── Existing fields (unchanged) ───────────────
  // ...

  // ── Admin extensions ───────────────────────────
  isActive        Boolean    @default(true)     // NEW: soft deactivation
  deactivateReason String?                      // NEW: reason for deactivation
  lastLoginAt     DateTime?                     // NEW: track last login
  
  // Admin relations
  adminActions    AuditLog[] @relation("AdminActions")
}
```

### 1.3 Role Enum Extension

```prisma
enum NeatboardRole {
  CANDIDATE
  REFERRER
  BOTH
  ADMIN
  SUPER_ADMIN   // NEW: elevated admin with settings access
}
```

---

## 2. API Contracts

### 2.1 Dashboard APIs

#### GET `/api/admin/dashboard/stats`

Returns aggregated KPI metrics for the admin dashboard.

**Response:**
```json
{
  "totalUsers": 12847,
  "totalUsersChange": 12.3,
  "activeJobs": 10240,
  "activeJobsChange": 5.2,
  "pendingVerifications": 3,
  "monthlyRevenue": 8420,
  "monthlyRevenueChange": 23.5,
  "scrapeSuccessRate": 94.0
}
```

#### GET `/api/admin/dashboard/alerts`

Returns active admin alerts.

**Response:**
```json
{
  "alerts": [
    {
      "id": "notif_123",
      "type": "SCRAPE_FAILURE",
      "title": "Scrape Failed: Stripe",
      "message": "Last scrape returned 403 Forbidden",
      "severity": "ERROR",
      "actionUrl": "/admin/scraper/logs",
      "createdAt": "2026-02-21T02:15:00Z"
    }
  ],
  "unreadCount": 2
}
```

#### PATCH `/api/admin/dashboard/alerts/[alertId]`

Mark alert as read.

**Body:**
```json
{ "isRead": true }
```

#### GET `/api/admin/dashboard/activity`

Returns recent platform activity feed.

**Query Params:** `limit` (default: 20)

**Response:**
```json
{
  "events": [
    {
      "type": "user_signup",
      "description": "New user: jane@columbia.edu",
      "timestamp": "2026-02-21T10:32:00Z",
      "actorId": null
    }
  ]
}
```

---

### 2.2 User Management APIs

#### GET `/api/admin/users`

Paginated, filterable user directory.

**Query Params:**

| Param | Type | Description |
|-------|------|-------------|
| `q` | string | Search by name or email |
| `role` | NeatboardRole | Filter by role |
| `subscription` | SubscriptionStatus | Filter by subscription |
| `domain` | string | Filter by email domain |
| `isActive` | boolean | Filter by active status |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 50) |
| `sort` | string | Sort field (default: createdAt) |
| `order` | "asc" / "desc" | Sort direction (default: desc) |

**Response:**
```json
{
  "users": [
    {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@company.com",
      "domain": "company.com",
      "neatboardRole": "ADMIN",
      "subscriptionStatus": "FREE",
      "isActive": true,
      "createdAt": "2026-01-15T10:00:00Z",
      "lastLoginAt": "2026-02-21T09:30:00Z",
      "_count": {
        "resumes": 3,
        "applications": 12,
        "savedJobs": 8
      }
    }
  ],
  "pagination": {
    "total": 12847,
    "page": 1,
    "limit": 50,
    "pages": 257
  }
}
```

#### GET `/api/admin/users/[userId]`

Full user detail with activity data.

**Response:**
```json
{
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@company.com",
    "image": "https://...",
    "domain": "company.com",
    "neatboardRole": "CANDIDATE",
    "subscriptionStatus": "FREE",
    "subscriptionExpiresAt": null,
    "isActive": true,
    "createdAt": "2026-01-15T10:00:00Z",
    "lastLoginAt": "2026-02-21T09:30:00Z"
  },
  "resumes": [...],
  "applications": [...],
  "savedJobs": [...],
  "referralRequests": [...],
  "payments": [...]
}
```

#### PATCH `/api/admin/users/[userId]/role`

Change user role.

**Body:**
```json
{
  "role": "ADMIN",
  "reason": "Promoted to admin for operations"
}
```

#### PATCH `/api/admin/users/[userId]/subscription`

Update user subscription.

**Body:**
```json
{
  "status": "PREMIUM",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Promotional grant"
}
```

#### PATCH `/api/admin/users/[userId]/deactivate`

Deactivate/reactivate user account.

**Body:**
```json
{
  "isActive": false,
  "reason": "Violated platform terms"
}
```

---

### 2.3 Company Management APIs

#### GET `/api/admin/companies`

Paginated company directory.

**Query Params:** `q`, `atsType`, `tier`, `isActive`, `page`, `limit`, `sort`, `order`

#### POST `/api/admin/companies`

Create new company.

**Body:**
```json
{
  "name": "Stripe",
  "slug": "stripe",
  "careerPageUrl": "https://stripe.com/jobs",
  "logoUrl": "https://...",
  "industry": "Fintech",
  "tier": "TIER1",
  "atsType": "GREENHOUSE",
  "atsIdentifier": "stripe"
}
```

#### PATCH `/api/admin/companies/[companyId]`

Update company details.

#### POST `/api/admin/companies/[companyId]/test-connection`

Test ATS API connection.

**Response:**
```json
{
  "success": true,
  "jobCount": 520,
  "message": "Successfully connected to Greenhouse API for Stripe"
}
```

#### PATCH `/api/admin/companies/[companyId]/toggle`

Toggle company active status.

---

### 2.4 Job Management APIs

#### GET `/api/admin/jobs`

Paginated job directory with admin-specific data.

**Query Params:** `q`, `companyId`, `isActive`, `locationType`, `employmentType`, `experienceLevel`, `page`, `limit`, `sort`, `order`

**Response includes admin-specific fields:**
```json
{
  "jobs": [
    {
      "id": "job_123",
      "title": "Senior Engineer",
      "company": { "name": "Stripe", "id": "comp_456" },
      "location": "Remote",
      "isActive": true,
      "postedDate": "2026-02-20",
      "scrapedAt": "2026-02-21T02:15:00Z",
      "_count": {
        "savedBy": 45,
        "applications": 12
      }
    }
  ]
}
```

#### PATCH `/api/admin/jobs/bulk`

Bulk job actions.

**Body:**
```json
{
  "jobIds": ["job_123", "job_456"],
  "action": "deactivate"
}
```

---

### 2.5 Referrer Management APIs

(Extend existing `/api/admin/referrers` endpoints)

#### GET `/api/admin/referrers`

Enhanced: includes performance stats.

#### GET `/api/admin/referrers/[profileId]`

Full referrer detail with request history.

#### POST `/api/admin/referrers/bulk-verify`

Bulk verification.

**Body:**
```json
{
  "profileIds": ["prof_123", "prof_456"],
  "status": "VERIFIED",
  "note": "Batch verified after LinkedIn check"
}
```

---

### 2.6 Scraper Operations APIs

#### GET `/api/admin/scraper/health`

Scraper health overview.

**Response:**
```json
{
  "overallSuccessRate": 94.0,
  "jobsScrapedLast24h": 1240,
  "activeCompanies": 6,
  "lastRunAt": "2026-02-21T02:15:00Z",
  "companyStatus": [
    {
      "companyId": "comp_123",
      "companyName": "Stripe",
      "lastScrapeAt": "2026-02-21T02:15:00Z",
      "lastStatus": "SUCCESS",
      "activeJobs": 520,
      "successRate7d": 98.0
    }
  ]
}
```

#### POST `/api/admin/scraper/trigger`

Trigger manual scrape.

**Body:**
```json
{
  "companyId": "comp_123",     // optional: specific company
  "triggeredBy": "manual"
}
```

#### GET `/api/admin/scraper/logs`

Paginated scrape logs with filters.

**Query Params:** `companyId`, `status`, `dateFrom`, `dateTo`, `page`, `limit`

---

### 2.7 Financial APIs

#### GET `/api/admin/finance/revenue`

Revenue metrics.

**Query Params:** `period` (month/quarter/year)

**Response:**
```json
{
  "totalRevenue": 84200,
  "monthlyRevenue": 8420,
  "mrr": 6200,
  "activeSubscribers": 310,
  "breakdown": {
    "subscriptions": 6200,
    "perReferral": 2220
  },
  "trend": [
    { "month": "2026-01", "revenue": 6800 },
    { "month": "2026-02", "revenue": 8420 }
  ]
}
```

#### GET `/api/admin/finance/transactions`

Paginated transaction ledger.

**Query Params:** `type`, `status`, `dateFrom`, `dateTo`, `q`, `page`, `limit`

#### POST `/api/admin/finance/refunds`

Process refund.

**Body:**
```json
{
  "paymentIntentId": "pi_stripe_123",
  "amount": 2900,
  "reason": "Service not delivered within SLA"
}
```

---

### 2.8 Domain Management APIs

#### GET `/api/admin/domains`

All domains with user counts.

**Response:**
```json
{
  "domains": [
    {
      "id": "dom_123",
      "domain": "columbia.edu",
      "label": "Columbia University",
      "isActive": true,
      "userCount": 234,
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ]
}
```

#### POST `/api/admin/domains`

Add new domain.

#### PATCH `/api/admin/domains/[domainId]`

Toggle domain status.

#### DELETE `/api/admin/domains/[domainId]`

Remove domain (with impact preview).

---

### 2.9 Settings APIs

#### GET `/api/admin/settings/config`

All platform configuration values.

#### PATCH `/api/admin/settings/config/[key]`

Update configuration value.

**Body:**
```json
{
  "value": "2900",
  "reason": "Price increase for Q2"
}
```

#### GET `/api/admin/settings/audit-log`

Paginated audit log.

**Query Params:** `action`, `adminId`, `targetType`, `dateFrom`, `dateTo`, `page`, `limit`

#### GET `/api/admin/settings/admins`

List current admin users.

#### POST `/api/admin/settings/admins`

Grant admin role.

**Body:**
```json
{
  "userId": "user_123",
  "role": "ADMIN"
}
```

#### DELETE `/api/admin/settings/admins/[userId]`

Revoke admin role.

---

## 3. Key Aggregation Queries

### 3.1 Dashboard KPIs

```sql
-- Total users with change
SELECT
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_this_month,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '60 days'
                     AND created_at < NOW() - INTERVAL '30 days') as new_last_month
FROM users;

-- Active jobs
SELECT COUNT(*) FROM jobs WHERE is_active = true;

-- Pending verifications
SELECT COUNT(*) FROM referrer_profiles WHERE verification_status = 'PENDING';

-- Monthly revenue (from Stripe data)
SELECT COALESCE(SUM(payment_amount), 0) as revenue
FROM referral_requests
WHERE payment_status = 'COMPLETED'
  AND created_at >= date_trunc('month', CURRENT_DATE);

-- Scrape success rate (last 7 days)
SELECT
  COUNT(*) FILTER (WHERE status = 'SUCCESS') * 100.0 / NULLIF(COUNT(*), 0)
FROM scrape_logs
WHERE started_at >= NOW() - INTERVAL '7 days';
```

### 3.2 User Search

```typescript
// Prisma query for user directory
const users = await prisma.user.findMany({
  where: {
    OR: q ? [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
    ] : undefined,
    neatboardRole: role || undefined,
    subscriptionStatus: subscription || undefined,
    domain: domain || undefined,
    isActive: isActive !== undefined ? isActive : undefined,
  },
  include: {
    _count: {
      select: { resumes: true, applications: true, savedJobs: true }
    }
  },
  orderBy: { [sort]: order },
  skip: (page - 1) * limit,
  take: limit,
});
```

---

## 4. Caching Strategy

| Endpoint | Cache | TTL | Invalidation |
|----------|-------|-----|-------------|
| Dashboard stats | In-memory (React) | 60s | Auto-refresh |
| User directory | None | - | Always fresh |
| Company directory | None | - | Always fresh |
| Job directory | None | - | Always fresh |
| Scraper health | In-memory (React) | 30s | Auto-refresh |
| Revenue dashboard | In-memory (React) | 5min | Manual refresh button |
| Audit log | None | - | Always fresh |
| Platform config | Server-side | 5min | Invalidate on update |

> **Note:** Admin data should always be fresh. Caching is minimal — only for dashboard aggregations that involve expensive queries.

---

## 5. Authorization Middleware

```typescript
// All admin API routes require this middleware
export async function adminGuard(req: NextRequest) {
  const user = await getSessionUser(req);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = await getUserRole(user.id);

  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return { user, role };
}

// Super admin routes (settings/*) require elevated check
export async function superAdminGuard(req: NextRequest) {
  const { user, role } = await adminGuard(req);

  if (role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Super admin access required" },
      { status: 403 }
    );
  }

  return { user, role };
}
```

---

## 6. Audit Logging Pattern

Every mutating admin action should log to AuditLog:

```typescript
async function logAdminAction(
  adminId: string,
  action: AuditAction,
  targetType: string,
  targetId: string | null,
  details?: Record<string, unknown>
) {
  await prisma.auditLog.create({
    data: {
      adminId,
      action,
      targetType,
      targetId,
      details: details ?? Prisma.JsonNull,
    },
  });
}

// Usage example
await logAdminAction(
  adminUser.id,
  "USER_ROLE_CHANGE",
  "user",
  targetUserId,
  { fromRole: "CANDIDATE", toRole: "ADMIN", reason: "Promoted" }
);
```

---

_Last updated: February 21, 2026_
