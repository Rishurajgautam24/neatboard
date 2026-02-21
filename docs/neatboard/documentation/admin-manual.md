# NeatBoard Admin Manual

> Complete administrative guide for managing NeatBoard platform.

**Version:** 1.0  
**Last Updated:** February 21, 2026

---

## Table of Contents

1. [Admin Access](#admin-access)
2. [Admin Dashboard](#admin-dashboard)
3. [Company Management](#company-management)
4. [Referrer Management](#referrer-management)
5. [Scrape Management](#scrape-management)
6. [Domain Management](#domain-management)
7. [User Management](#user-management)
8. [Monitoring](#monitoring)
9. [API Reference](#api-reference)

---

## Admin Access

### How Admin Role is Assigned

Admin access is controlled through the `neatboardRole` field in the User model.

**Roles:**
| Role | Access Level |
|------|--------------|
| `CANDIDATE` | Regular user |
| `REFERRER` | Can register as referrer |
| `BOTH` | Candidate + Referrer |
| `ADMIN` | Full admin access |

### Granting Admin Access

Admin role can be assigned directly in the database:

```sql
UPDATE users
SET neatboardRole = 'ADMIN'
WHERE email = 'admin@company.com';
```

Or via Prisma:

```typescript
await prisma.user.update({
  where: { email: "admin@company.com" },
  data: { neatboardRole: "ADMIN" },
});
```

### Accessing Admin Panel

1. Sign in with an admin account
2. Navigate to `/admin/referrers`
3. If authorized, you'll see the admin interface
4. If not authorized, you'll be redirected

**Admin routes:**

- `/admin/referrers` - Referrer verification
- `/admin/companies` - Company management (future)
- `/admin/domains` - Domain whitelist (future)
- `/admin/scrape` - Scrape logs (future)

---

## Admin Dashboard

### Layout

The admin panel has a consistent layout:

```
┌─────────────────────────────────────────────────────────────┐
│  ADMIN                              [Back to App] [Sign Out]│
├─────────────────────────────────────────────────────────────┤
│  [Referrers] [Companies] [Scrape] [Domains]               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [Content Area]                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Navigation

| Link      | Description                  |
| --------- | ---------------------------- |
| Referrers | Manage referrer verification |
| Companies | View and manage companies    |
| Scrape    | View scraper logs            |
| Domains   | Manage allowed email domains |

---

## Company Management

### Viewing Companies

Navigate to `/admin/companies` to see all companies.

#### Company List

| Field    | Description             |
| -------- | ----------------------- |
| Name     | Company name            |
| Industry | Industry category       |
| ATS Type | Greenhouse, Lever, etc. |
| Jobs     | Active job count        |
| Status   | Active/Inactive         |
| Actions  | Edit, Deactivate        |

### Adding a New Company

Companies can be added via database or API:

```sql
INSERT INTO companies (
  id,
  name,
  slug,
  careerPageUrl,
  atsType,
  atsIdentifier,
  isActive
) VALUES (
  gen_random_uuid(),
  'Company Name',
  'company-name',
  'https://careers.company.com',
  'LEVER',
  'company-slug',
  true
);
```

#### Finding ATS Identifiers

**For Greenhouse:**

1. Visit company career page: `https://boards.greenhouse.io/companyname`
2. The path after `/boards/` is the board token
3. Example: `boards.greenhouse.io/stripe` → token: `stripe`

**For Lever:**

1. Visit company career page: `https://jobs.lever.co/companyname`
2. The path after `/lever.co/` is the company slug
3. Example: `jobs.lever.co/linear` → slug: `linear`

### Editing Company Information

Editable fields:

- Name
- Career Page URL
- Logo URL
- Industry
- ATS Type
- ATS Identifier

### Activating/Deactivating Companies

**Deactivate** a company to:

- Stop scraping new jobs
- Hide company from listings
- Preserve historical data

**Activate** a company to:

- Resume job scraping
- Show in company filters
- Allow new listings

---

## Referrer Management

### Overview

The referrer management interface handles verification of users who want to become referrers.

**Route:** `/admin/referrers`

### Dashboard Statistics

The page shows key metrics:

```
┌─────────┬──────────┬──────────┬──────────┬──────────┐
│  Total  │ Pending  │ Verified │ Rejected │  Active  │
│    25   │    3     │    18    │    4     │    12    │
└─────────┴──────────┴──────────┴──────────┴──────────┘
```

| Metric   | Description                  |
| -------- | ---------------------------- |
| Total    | All referrer profiles        |
| Pending  | Awaiting verification        |
| Verified | Approved referrers           |
| Rejected | Declined applications        |
| Active   | Currently accepting requests |

### Verification Queue

Pending referrers appear in the verification section.

#### Reviewing a Referrer

When reviewing, check:

1. **Employment verification**
   - Does the person work at the claimed company?
   - Is the job title accurate?

2. **Profile completeness**
   - Are target skills specified?
   - Is experience range reasonable?
   - Is LinkedIn profile provided?

3. **Legitimacy checks**
   - No suspicious patterns
   - Email domain matches company
   - Information is consistent

#### Approving a Referrer

To approve:

1. Find referrer in "Pending" section
2. Click "Approve" button
3. Profile status changes to "VERIFIED"
4. Referrer is notified (future)
5. They can now accept referral requests

**What happens on approval:**

- `verificationStatus` → `VERIFIED`
- `isActive` → `true` (if first time)
- User role may be updated to `REFERRER`

#### Rejecting a Referrer

To reject:

1. Find referrer in "Pending" section
2. Click "Reject" button
3. Optionally add a note explaining why
4. Profile status changes to `REJECTED`

**Rejection reasons (common):**

- Cannot verify employment
- Invalid LinkedIn profile
- Suspicious information
- Incomplete profile

### All Referrers View

View all referrers regardless of status:

| Status   | Count | Shown        |
| -------- | ----- | ------------ |
| Pending  | X     | Yellow badge |
| Verified | X     | Green badge  |
| Rejected | X     | Red badge    |

**For each referrer:**

- Company and job title
- User email (for contact)
- Target skills
- Experience range
- Monthly limit
- Verification status
- Active/inactive toggle
- Notes from verification

### Managing Active Referrers

Verified referrers can be:

- **Deactivated**: Temporarily stop receiving requests
- **Reactivated**: Allow requests again
- **Deleted**: Permanently remove (rare)

---

## Scrape Management

### Viewing Scrape Logs

Navigate to `/admin/scrape` to see scraping history.

#### Log Entry Information

| Field            | Description                    |
| ---------------- | ------------------------------ |
| Company          | Company that was scraped       |
| Status           | RUNNING/SUCCESS/PARTIAL/FAILED |
| Triggered By     | cron/api/manual                |
| Jobs Fetched     | Total jobs from API            |
| Jobs Inserted    | New jobs added                 |
| Jobs Updated     | Existing jobs modified         |
| Jobs Deactivated | Marked as inactive             |
| Started          | When scrape started            |
| Completed        | When scrape finished           |
| Errors           | Error messages if any          |

### Understanding Status

| Status  | Meaning                         |
| ------- | ------------------------------- |
| RUNNING | Currently in progress           |
| SUCCESS | All jobs fetched, no errors     |
| PARTIAL | Some jobs fetched, some errors  |
| FAILED  | Critical error, no jobs fetched |

### Triggering a Manual Scrape

**Via API:**

```bash
curl -X POST https://neatboard.com/api/internal/scrape \
  -H "Content-Type: application/json" \
  -H "x-internal-secret: YOUR_SECRET" \
  -d '{"triggeredBy": "manual"}'
```

**Or trigger for specific company:**

```bash
curl -X POST https://neatboard.com/api/internal/scrape/company/COMPANY_ID \
  -H "x-internal-secret: YOUR_SECRET"
```

### Troubleshooting Failed Scrapes

**Common errors:**

| Error         | Cause                   | Solution                 |
| ------------- | ----------------------- | ------------------------ |
| 404 Not Found | Invalid ATS identifier  | Check company slug/token |
| 403 Forbidden | Rate limited            | Wait and retry           |
| Timeout       | Company slow to respond | Increase timeout         |
| Invalid JSON  | API changed format      | Update adapter           |

**Debug steps:**

1. Check error message in log
2. Visit company's careers page
3. Verify ATS identifier is correct
4. Try manual scrape
5. Contact support if persists

---

## Domain Management

### Viewing Allowed Domains

Navigate to `/admin/domains` to see whitelisted domains.

#### Domain List

| Domain      | Label       | Status | Added        |
| ----------- | ----------- | ------ | ------------ |
| company.com | Engineering | Active | Jan 1, 2026  |
| partner.org | Partners    | Active | Jan 15, 2026 |

### Adding a Domain

```sql
INSERT INTO allowed_domains (domain, label)
VALUES ('newcompany.com', 'New Company');
```

### Removing a Domain

```sql
DELETE FROM allowed_domains
WHERE domain = 'oldcompany.com';
```

**Warning:** Users from removed domains will lose access.

### Domain Verification Flow

When a user signs in:

1. Extract email domain (e.g., `john@company.com` → `company.com`)
2. Check against allowed_domains
3. If matched, grant access
4. If not matched, show access denied

---

## User Management

### Viewing Users

User data is accessible via database or future admin UI.

**User fields:**

- Email
- Name
- Image URL
- Domain
- Role (CANDIDATE/REFERRER/BOTH/ADMIN)
- Subscription status (FREE/PREMIUM)
- Created date
- Last login

### Managing User Roles

**Change role:**

```sql
UPDATE users
SET neatboardRole = 'BOTH'
WHERE email = 'user@company.com';
```

**Downgrade admin:**

```sql
UPDATE users
SET neatboardRole = 'CANDIDATE'
WHERE email = 'former-admin@company.com';
```

### Subscription Management

Users can have:

- **FREE**: Basic access
- **PREMIUM**: Unlimited referral requests, features

**Check subscription:**

```sql
SELECT email, subscriptionStatus, subscriptionExpiresAt
FROM users
WHERE subscriptionStatus = 'PREMIUM';
```

---

## Monitoring

### Key Metrics to Track

#### User Activity

- Daily active users
- Sign-ups per day
- Session duration

#### Job Health

- Total active jobs
- Jobs per company
- Inactive job ratio
- Duplicate rate

#### Referral Activity

- Pending requests
- Accepted requests
- Monthly referral volume
- Revenue (if applicable)

### Logs to Review

1. **Scrape logs** - Job ingestion health
2. **API logs** - Error rates (via hosting provider)
3. **Auth logs** - Failed sign-ins
4. **Database logs** - Query performance

### Performance Monitoring

| Metric          | Target | Alert Threshold |
| --------------- | ------ | --------------- |
| Search latency  | < 2s   | > 3s            |
| Page load       | < 3s   | > 5s            |
| API error rate  | < 1%   | > 5%            |
| Scraper success | > 90%  | < 80%           |

---

## API Reference

### Admin API Endpoints

#### Referrers

**List all referrers**

```
GET /api/admin/referrers
```

Response:

```json
{
  "referrers": [
    {
      "id": "ref_123",
      "userId": "user_456",
      "companyId": "comp_789",
      "company": { "name": "Stripe" },
      "jobTitle": "Senior Engineer",
      "verificationStatus": "PENDING",
      "targetSkills": ["React", "TypeScript"],
      "isActive": false,
      "user": { "email": "user@company.com" }
    }
  ],
  "stats": {
    "totalReferrers": 25,
    "pendingReferrers": 3,
    "verifiedReferrers": 18,
    "rejectedReferrers": 4,
    "activeReferrers": 12
  }
}
```

**Verify referrer**

```
POST /api/admin/referrers/[profileId]/verify
```

Body:

```json
{
  "status": "VERIFIED",
  "note": "Employment verified via LinkedIn"
}
```

#### Companies

**List companies**

```
GET /api/admin/companies
```

**Update company**

```
PATCH /api/admin/companies/[companyId]
```

Body:

```json
{
  "isActive": false,
  "industry": "Fintech"
}
```

#### Scrape

**Trigger scrape**

```
POST /api/internal/scrape
```

Headers:

```
x-internal-secret: YOUR_SECRET
```

Body:

```json
{
  "triggeredBy": "manual"
}
```

---

## Best Practices

### Daily Admin Tasks

1. **Check verification queue** - Review pending referrers
2. **Monitor scrape logs** - Ensure jobs are updating
3. **Check error reports** - Address any issues

### Weekly Reviews

1. **User activity metrics** - Sign-ups, engagement
2. **Job health** - Active count, duplicates
3. **Referral volume** - Requests, completions

### Monthly Tasks

1. **Domain review** - Remove inactive domains
2. **Company audit** - Check for stale companies
3. **Performance review** - Latency, errors

---

## Troubleshooting

### Common Admin Issues

**Can't access admin panel**

- Verify your role is ADMIN
- Check database user table

**Verification not working**

- Check referrer profile exists
- Verify email in system
- Review error logs

**Scrape failing repeatedly**

- Check ATS identifier
- Verify company is active
- Review error message
- Contact ATS support if API down

### Getting Help

- Technical issues: tech@neatboard.com
- Escalations: admin@neatboard.com

---

_Last updated: February 2026_
