# Referral System Feature Specification

> Detailed specification for the Referral Marketplace feature.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. Overview

The Referral System connects candidates with employees (referrers) who can refer them to their companies. This creates a win-win-win scenario: candidates get referred, referrers get rewarded, and companies get quality hires.

---

## 2. User Experience

### 2.1 Referrer Directory

```
┌─────────────────────────────────────────────────────────────┐
│  Find a Referrer                                               │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐                            │
│  │ Company ▼  │ │ Skills   ▼  │  [Search]                  │
│  └─────────────┘ └─────────────┘                            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Senior Engineer @ Google                              │    │
│  │ Skills: React, Node.js, Python                       │    │
│  │ Experience: 3-7 years                                 │    │
│  │ Slots: 3 available this month                         │    │
│  │ [Request Referral]                                   │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Product Manager @ Meta                               │    │
│  │ Skills: Product Strategy, Analytics                  │    │
│  │ Experience: 5-10 years                               │    │
│  │ Slots: 1 available this month                        │    │
│  │ [Request Referral]                                   │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Referral Request Flow

```
┌─────────────────────────────────────────────────────────────┐
│  Request Referral                                           │
├─────────────────────────────────────────────────────────────┤
│  To: Senior Engineer @ Google                               │
│                                                             │
│  Your Message:                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Hi, I'm interested in the Software Engineer role.   │    │
│  │ I have 5 years of experience in full-stack          │    │
│  │ development with React and Node.js...              │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
:                                            │  Select Resume │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ ○ Engineering Resume (Primary)                      │    │
│  │ ○ Frontend Version                                 │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
│  Referral Fee: $50 (paid by candidate)                      │
│                                                             │
│  [Cancel]                                      [Submit]     │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Features

### 3.1 Referrer Registration

| Feature            | Description                           |
| ------------------ | ------------------------------------- |
| Create Profile     | Submit company, job title, department |
| Set Skills         | Define candidate skills seeking       |
| Set Experience     | Define experience range               |
| Set Limit          | Monthly referral capacity             |
| LinkedIn           | Link to LinkedIn profile              |
| Admin Verification | Require admin approval                |

### 3.2 Referrer Directory

| Feature           | Description                 |
| ----------------- | --------------------------- |
| Anonymous Display | Show role/company, not name |
| Skill Filter      | Filter by skills            |
| Company Filter    | Filter by company           |
| Availability      | Show available slots        |
| Match Score       | Show compatibility          |

### 3.3 Referral Requests

| Feature         | Description                               |
| --------------- | ----------------------------------------- |
| Request Form    | Message + resume                          |
| Payment         | Stripe checkout                           |
| Status Tracking | PENDING → ACCEPTED → REFERRED → COMPLETED |
| Notifications   | Email alerts                              |

### 3.4 Referrer Dashboard

| Feature           | Description           |
| ----------------- | --------------------- |
| Incoming Requests | View pending requests |
| Accept/Decline    | Respond to requests   |
| Referral History  | Past referrals        |

---

## 4. Data Model

### 4.1 ReferrerProfile

```typescript
interface ReferrerProfile {
  id: string;
  userId: string;
  companyId: string;
  jobTitle: string;
  department?: string;
  linkedinUrl?: string;
  targetSkills: string[];
  minExperience: number;
  maxExperience: number;
  monthlyLimit: number;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  verificationNote?: string;
  isActive: boolean;
}
```

### 4.2 ReferralRequest

```typescript
interface ReferralRequest {
  id: string;
  candidateId: string;
  referrerProfileId: string;
  message?: string;
  status:
    | "PENDING"
    | "ACCEPTED"
    | "DECLINED"
    | "REFERRED"
    | "COMPLETED"
    | "CANCELLED";
  paymentStatus:
    | "NOT_REQUIRED"
    | "PENDING"
    | "COMPLETED"
    | "REFUNDED"
    | "FAILED";
  amount?: number;
  stripePaymentId?: string;
  referredAt?: Date;
}
```

### 4.3 ReferralMatch

```typescript
interface ReferralMatch {
  id: string;
  candidateId: string;
  referrerProfileId: string;
  score: number;
  matchReasons: string[];
}
```

---

## 5. API Endpoints

### 5.1 Referrer Profile

| Method | Endpoint                       | Description             |
| ------ | ------------------------------ | ----------------------- |
| GET    | `/api/board/referrer/profile`  | Get my referrer profile |
| POST   | `/api/board/referrer/register` | Register as referrer    |
| PATCH  | `/api/board/referrer/profile`  | Update profile          |

### 5.2 Referrer Requests

| Method | Endpoint                            | Description           |
| ------ | ----------------------------------- | --------------------- |
| GET    | `/api/board/referrer/requests`      | Get incoming requests |
| PATCH  | `/api/board/referrer/requests/[id]` | Accept/decline        |

### 5.3 Candidate Requests

| Method | Endpoint                           | Description    |
| ------ | ---------------------------------- | -------------- |
| GET    | `/api/board/referrals`             | List referrals |
| POST   | `/api/board/referrals/request`     | Submit request |
| GET    | `/api/board/referrals/my-requests` | My requests    |

### 5.4 Matching

| Method | Endpoint             | Description               |
| ------ | -------------------- | ------------------------- |
| GET    | `/api/board/matches` | Get match recommendations |

---

## 6. Matching Algorithm

### 6.1 Score Calculation

```
Match Score = Skill Match (40%) + Experience Match (30%) + Availability (20%) + Bonus (10%)
```

### 6.2 Skill Match

- Extract skills from candidate profile
- Compare with referrer's target skills
- Score based on overlap percentage

### 6.3 Experience Match

- Candidate years of experience
- Referrer's min/max experience range
- Full points if within range, partial outside

### 6.4 Availability

- Referrer's monthly limit
- Current requests this month
- Score based on available slots

---

## 7. Payment Flow

### 7.1 Stripe Integration

```
1. Candidate submits referral request
2. System creates Stripe checkout session
3. Candidate completes payment
4. Stripe webhook confirms payment
5. Referrer sees request as ACCEPTED
6. Candidate status: REFERRED
7. On hire: Payment released to referrer
```

### 7.2 Payment States

| State        | Description         |
| ------------ | ------------------- |
| NOT_REQUIRED | No payment needed   |
| PENDING      | Payment in progress |
| COMPLETED    | Payment successful  |
| REFUNDED     | Payment refunded    |
| FAILED       | Payment failed      |

---

## 8. Notifications

### 8.1 Email Triggers

| Event              | Recipient | Template             |
| ------------------ | --------- | -------------------- |
| New request        | Referrer  | new_referral_request |
| Request accepted   | Candidate | request_accepted     |
| Request declined   | Candidate | request_declined     |
| Referral completed | Referrer  | referral_completed   |

---

## 9. Admin Features

### 9.1 Referrer Management

| Action  | Description                   |
| ------- | ----------------------------- |
| Verify  | Approve referrer registration |
| Reject  | Deny registration             |
| Suspend | Temporarily disable           |
| View    | See full profile              |

### 9.2 Referral Tracking

| Metric            | Description           |
| ----------------- | --------------------- |
| Total Referrals   | All time              |
| Monthly Referrals | This month            |
| Completion Rate   | % that result in hire |
| Average Payment   | Per referral          |

---

## 10. Related Documentation

- [User Manual](../07-manuals/user-manual.md)
- [Admin Manual](../07-manuals/admin-manual.md)
- [API Overview](../04-api/overview.md)
- [Database Schema](../05-database/schema.md)
