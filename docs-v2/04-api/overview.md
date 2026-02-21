# API Overview

> API documentation for developers integrating with NeatBoard.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. API Introduction

### 1.1 Base URL

| Environment | URL                                 |
| ----------- | ----------------------------------- |
| Production  | `https://neatboard.com/api`         |
| Staging     | `https://staging.neatboard.com/api` |
| Local       | `http://localhost:3000/api`         |

### 1.2 Authentication

Most endpoints require authentication via session cookies. Admin endpoints require ADMIN role.

```
Authorization: Cookie (auth-session)
```

### 1.3 Response Format

All responses follow this format:

```typescript
// Success
{
  "success": true,
  "data": { ... }
}

// Error
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

### 1.4 Rate Limiting

| Endpoint    | Limit      |
| ----------- | ---------- |
| Public APIs | 100/minute |
| Auth APIs   | 10/minute  |
| Admin APIs  | 60/minute  |

---

## 2. API Endpoints

### 2.1 Admin APIs

All admin endpoints require ADMIN role.

| Method | Endpoint                           | Description                 |
| ------ | ---------------------------------- | --------------------------- |
| GET    | `/api/admin/users`                 | List all users              |
| GET    | `/api/admin/users/[userId]`        | Get user details            |
| PATCH  | `/api/admin/users/[userId]`        | Update user (suspend, role) |
| DELETE | `/api/admin/users/[userId]`        | Delete user                 |
| GET    | `/api/admin/companies`             | List companies              |
| PATCH  | `/api/admin/companies/[companyId]` | Update company              |
| GET    | `/api/admin/jobs`                  | List jobs                   |
| PATCH  | `/api/admin/jobs/[jobId]`          | Update job                  |
| DELETE | `/api/admin/jobs/[jobId]`          | Delete job                  |
| GET    | `/api/admin/domains`               | List domains                |
| POST   | `/api/admin/domains`               | Add domain                  |
| PATCH  | `/api/admin/domains/[domainId]`    | Update domain               |
| DELETE | `/api/admin/domains/[domainId]`    | Delete domain               |
| GET    | `/api/admin/settings`              | Get platform settings       |
| PATCH  | `/api/admin/settings`              | Update settings             |
| GET    | `/api/admin/audit`                 | Get audit logs              |

### 2.2 Board APIs

| Method | Endpoint                                   | Description               |
| ------ | ------------------------------------------ | ------------------------- |
| GET    | `/api/board/jobs`                          | List jobs with filters    |
| GET    | `/api/board/jobs/[jobId]`                  | Get job details           |
| GET    | `/api/board/companies`                     | List companies            |
| GET    | `/api/board/companies/[companyId]`         | Get company details       |
| GET    | `/api/board/applications`                  | List user's applications  |
| POST   | `/api/board/applications`                  | Create application        |
| PATCH  | `/api/board/applications/[appId]`          | Update application        |
| DELETE | `/api/board/applications/[appId]`          | Delete application        |
| GET    | `/api/board/saved`                         | List saved jobs           |
| POST   | `/api/board/jobs/[jobId]/save`             | Save job                  |
| DELETE | `/api/board/jobs/[jobId]/save`             | Unsave job                |
| GET    | `/api/board/referrals`                     | List referrals            |
| GET    | `/api/board/referrer/profile`              | Get referrer profile      |
| POST   | `/api/board/referrer/register`             | Register as referrer      |
| GET    | `/api/board/referrer/requests`             | Get referral requests     |
| PATCH  | `/api/board/referrer/requests/[requestId]` | Respond to request        |
| POST   | `/api/board/referrals/request`             | Request referral          |
| GET    | `/api/board/matches`                       | Get match recommendations |

### 2.3 Export APIs

| Method | Endpoint                  | Description            |
| ------ | ------------------------- | ---------------------- |
| GET    | `/api/export/[versionId]` | Export resume as PDF   |
| GET    | `/api/preview`            | Preview resume as HTML |

### 2.4 Internal APIs

Internal APIs require `INTERNAL_API_SECRET` header.

| Method | Endpoint               | Description            |
| ------ | ---------------------- | ---------------------- |
| POST   | `/api/internal/scrape` | Trigger job scrape     |
| POST   | `/api/internal/match`  | Run matching algorithm |

---

## 3. Data Models

### 3.1 User

```typescript
{
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  neatboardRole: "CANDIDATE" | "REFERRER" | "BOTH" | "ADMIN";
  subscriptionStatus: "FREE" | "PREMIUM";
  createdAt: Date;
}
```

### 3.2 Job

```typescript
{
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  locationType: "REMOTE" | "HYBRID" | "ONSITE" | null;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | null;
  experienceLevel: "ENTRY" | "MID" | "SENIOR" | "LEAD" | "EXECUTIVE" | null;
  salaryMin: number | null;
  salaryMax: number | null;
  companyId: string;
  company: {
    id: string;
    name: string;
  }
  isActive: boolean;
  postedDate: Date | null;
  applicationUrl: string | null;
}
```

### 3.3 Application

```typescript
{
  id: string;
  userId: string;
  jobId: string;
  resumeVersionId: string;
  stage: "APPLIED" |
    "PHONE_SCREEN" |
    "INTERVIEW" |
    "OFFER" |
    "REJECTED" |
    "WITHDRAWN";
  notes: string | null;
  createdAt: Date;
}
```

### 3.4 ReferralRequest

```typescript
{
  id: string;
  candidateId: string;
  referrerProfileId: string;
  status: "PENDING" |
    "ACCEPTED" |
    "DECLINED" |
    "REFERRED" |
    "COMPLETED" |
    "CANCELLED";
  message: string | null;
  paymentStatus: "NOT_REQUIRED" |
    "PENDING" |
    "COMPLETED" |
    "REFUNDED" |
    "FAILED";
  amount: number | null;
  createdAt: Date;
}
```

---

## 4. Error Codes

| Code             | HTTP Status | Description          |
| ---------------- | ----------- | -------------------- |
| UNAUTHORIZED     | 401         | Not authenticated    |
| FORBIDDEN        | 403         | Not authorized       |
| NOT_FOUND        | 404         | Resource not found   |
| VALIDATION_ERROR | 400         | Invalid request data |
| RATE_LIMITED     | 429         | Too many requests    |
| INTERNAL_ERROR   | 500         | Server error         |

---

## 5. Examples

### 5.1 List Jobs

```bash
curl -X GET "https://neatboard.com/api/board/jobs?limit=10&offset=0" \
  -H "Cookie: auth-session=..."
```

Response:

```json
{
  "success": true,
  "data": {
    "jobs": [...],
    "total": 1234,
    "limit": 10,
    "offset": 0
  }
}
```

### 5.2 Create Application

```bash
curl -X POST "https://neatboard.com/api/board/applications" \
  -H "Cookie: auth-session=..." \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "job_abc123",
    "resumeVersionId": "version_xyz789"
  }'
```

### 5.3 Admin: Suspend User

```bash
curl -X PATCH "https://neatboard.com/api/admin/users/user_abc123" \
  -H "Cookie: auth-session=..." \
  -H "Content-Type: application/json" \
  -d '{
    "action": "SUSPEND"
  }'
```

---

## 6. SDK

For easier integration, consider using our JavaScript SDK:

```typescript
import { NeatBoard } from "@neatboard/sdk";

const client = new NeatBoard({
  apiKey: "your-api-key",
});

const jobs = await client.jobs.list({
  limit: 10,
  location: "Remote",
});
```

_Note: SDK coming soon._

---

## Related Documentation

- [Technical Architecture](./03-technical/architecture.md)
- [Developer Setup](./06-guides/developer-setup.md)
