# NeatBoard Roadmap

> Comprehensive feature roadmap and upcoming development plans for NeatBoard.

**Version:** 1.0  
**Last Updated:** February 2026

---

## Table of Contents

1. [Current Status](#current-status)
2. [Phase 3: Referral Marketplace](#phase-3-referral-marketplace)
3. [Phase 4: Integration & Polish](#phase-4-integration--polish)
4. [Phase 5: Scale & Enhance](#phase-5-scale--enhance)
5. [Feature Prioritization](#feature-prioritization)
6. [Technical Debt](#technical-debt)
7. [Future Considerations](#future-considerations)

---

## Current Status

### Phase Completion Summary

| Phase   | Name                 | Status         | Progress |
| ------- | -------------------- | -------------- | -------- |
| Phase 0 | Foundation & Setup   | ✅ Complete    | 100%     |
| Phase 1 | Job Discovery MVP    | ✅ Complete    | 100%     |
| Phase 2 | Application Tracker  | ✅ Complete    | 100%     |
| Phase 3 | Referral Marketplace | ✅ Complete    | 100%     |
| Phase 4 | Integration & Polish | 🔲 In Progress | 40%      |
| Phase 5 | Scale & Enhance      | 🔲 Not Started | 0%       |

### MVP Completion Checklist

| Criterion         | Target              | Current        | Status     |
| ----------------- | ------------------- | -------------- | ---------- |
| Active Jobs       | 10,000              | ~1,300         | 🔲 13%     |
| Companies         | 10+                 | 6              | 🔲 60%     |
| Scraper Stability | 7 days ≥90% success | Not tested     | 🔲 Pending |
| Search Latency    | < 2s                | Tested locally | ✅ Done    |
| Mobile Responsive | All pages           | Done           | ✅ Done    |

---

## Phase 3: Referral Marketplace

### Completed Features

| Feature               | Status | Description                     |
| --------------------- | ------ | ------------------------------- |
| Referrer Registration | ✅     | Users can register as referrers |
| Admin Verification    | ✅     | Approve/reject referrers        |
| Referrer Directory    | ✅     | Browse anonymized referrers     |
| Directory Filters     | ✅     | Filter by company/skill         |
| Slot Availability     | ✅     | Shows available referral slots  |

**Week 10 - Matching Engine:**

| Feature             | Status | Description                                    |
| ------------------- | ------ | ---------------------------------------------- |
| Candidate Profile   | ✅     | Form for candidates to add skills, experience  |
| Match Scoring       | ✅     | Algorithm to score candidate-referrer fit      |
| Email Notifications | ✅     | Alert candidates of high matches (placeholder) |
| Internal Match API  | ✅     | Batch processing endpoint                      |

**Week 11 - Referral Request + Payment:**

| Feature            | Status | Description                   |
| ------------------ | ------ | ----------------------------- |
| Request Creation   | ✅     | Candidate requests referral   |
| Stripe Checkout    | ✅     | Payment integration           |
| Webhook Handler    | ✅     | Process payment confirmations |
| Request Status     | ✅     | Track request through flow    |
| My Requests Page   | ✅     | Candidate sees their requests |
| Referrer Dashboard | ✅     | View incoming requests        |
| Accept/Decline     | ✅     | Referrer responds to requests |

### Remaining Work (Week 10-12)

#### Week 10: Matching Engine

**Objective:** Automatically match candidates to referrers based on profile fit.

**Features:**

| Feature             | Priority | Description                                   |
| ------------------- | -------- | --------------------------------------------- |
| Candidate Profile   | MUST     | Form for candidates to add skills, experience |
| Match Scoring       | MUST     | Algorithm to score candidate-referrer fit     |
| Email Notifications | SHOULD   | Alert candidates of high matches              |
| Weekly Batch        | SHOULD   | Run matching on schedule                      |
| Anti-Spam           | SHOULD   | Limit notifications per candidate             |

**Match Scoring Algorithm:**

```typescript
interface MatchScore {
  skillMatch: number; // 0-40 points
  experienceMatch: number; // 0-30 points
  companyInterest: number; // 0-20 points
  availability: number; // 0-10 points
  // Total: 0-100
}

// Thresholds:
// 80-100: Excellent match - send notification
// 60-79: Good match - candidate can browse
// 0-59: No match - don't show
```

**Candidate Profile Fields:**

| Field            | Type     | Required |
| ---------------- | -------- | -------- |
| Target Companies | string[] | Yes      |
| Target Roles     | string[] | Yes      |
| Skills           | string[] | Yes      |
| Years Experience | number   | Yes      |
| Location         | string   | No       |
| Resume URL       | URL      | No       |

#### Week 11: Referral Request + Payment

**Objective:** Complete the referral request flow with payment integration.

**Features:**

| Feature              | Priority | Description                   |
| -------------------- | -------- | ----------------------------- |
| Request Creation     | MUST     | Candidate requests referral   |
| Checkout Flow        | MUST     | Stripe integration            |
| Webhook Handler      | MUST     | Process payment confirmations |
| Premium Subscription | SHOULD   | Monthly unlimited requests    |
| Request Status       | MUST     | Track request through flow    |

**Payment Flow:**

```
1. Candidate clicks "Request Referral"
2. System checks:
   - Referrer has slots
   - No existing pending request
3. If free user with payment required:
   - Redirect to Stripe Checkout
   - Complete payment
4. If premium or no payment needed:
   - Create request directly
5. Webhook confirms payment
6. Request status → PENDING
7. Referrer notified
```

**Request Statuses:**

| Status    | Description                |
| --------- | -------------------------- |
| PENDING   | Awaiting referrer response |
| ACCEPTED  | Referrer accepted          |
| DECLINED  | Referrer declined          |
| REFERRED  | Referral submitted         |
| COMPLETED | Candidate got job          |
| CANCELLED | Candidate cancelled        |

**Stripe Integration:**

- Checkout Sessions for one-time payments
- Subscriptions for premium users
- Webhook handlers for:
  - `checkout.session.completed`
  - `customer.subscription.created`
  - `invoice.payment_failed`

#### Week 12: Referral Tracking and Polish

**Objective:** Complete referral tracking and improve UX.

**Features:**

| Feature            | Priority | Description                   |
| ------------------ | -------- | ----------------------------- |
| My Requests Page   | MUST     | Candidate sees their requests |
| Referrer Dashboard | MUST     | View incoming requests        |
| Accept/Decline     | MUST     | Referrer responds to requests |
| Contact Reveal     | SHOULD   | Show contact after accept     |
| Dispute Handling   | COULD    | Placeholder for issues        |

**Candidate Request View:**

```
┌─────────────────────────────────────────────┐
│  My Referral Requests                       │
├─────────────────────────────────────────────┤
│  Status: ACCEPTED                          │
│  Referrer: Stripe - Senior Engineer          │
│  Applied: Jan 15, 2026                     │
│  [View Details] [Cancel Request]            │
├─────────────────────────────────────────────┤
│  Status: PENDING                            │
│  Referrer: Notion - Product Manager         │
│  Applied: Jan 20, 2026                      │
│  [View Details] [Cancel Request]            │
└─────────────────────────────────────────────┘
```

**Referrer Dashboard:**

```
┌─────────────────────────────────────────────┐
│  Incoming Requests (3)                      │
├─────────────────────────────────────────────┤
│  John D. - Senior Eng - Stripe              │
│  Skills: React, Node, Python               │
│  Experience: 5 years                        │
│  Message: "I'd love to join Stripe!"       │
│                                             │
│  [Accept] [Decline]                         │
├─────────────────────────────────────────────┤
│  Jane S. - PM - Notion                      │
│  Skills: Product, Strategy                  │
│  [Accept] [Decline]                         │
└─────────────────────────────────────────────┘
```

---

## Phase 4: Integration & Polish

**Objective:** Cross-product experience polished, system production-hardened.

### Deep Linking

| Feature            | Priority | Description                      |
| ------------------ | -------- | -------------------------------- |
| Resume to Job      | MUST     | Open EasyResume with job details |
| Job to Resume      | MUST     | "Build resume for this job"      |
| Application Resume | SHOULD   | Link apps to resume versions     |

**Implementation:**

```typescript
// Deep link from NeatBoard to EasyResume
// URL: https://easyresume.com/editor?jobTitle=Senior+Engineer&company=Stripe&description=...

// Deep link from EasyResume to NeatBoard
// URL: https://neatboard.com/board/jobs?companyId=stripe&title=engineer
```

### User Experience

| Feature         | Priority | Description                 |
| --------------- | -------- | --------------------------- |
| Onboarding Flow | SHOULD   | First-time user tour        |
| Empty States    | SHOULD   | Better empty state designs  |
| Loading States  | MUST     | Skeleton screens everywhere |
| Error Handling  | MUST     | Friendly error messages     |

### Performance & Monitoring

| Feature            | Priority | Description          |
| ------------------ | -------- | -------------------- |
| Sentry Integration | MUST     | Full error tracking  |
| Load Testing       | SHOULD   | 100 concurrent users |
| Performance Budget | SHOULD   | Lighthouse scores    |

### SEO

| Feature         | Priority | Description           |
| --------------- | -------- | --------------------- |
| Meta Tags       | MUST     | OG tags for all pages |
| Sitemap         | MUST     | Include /board/jobs   |
| Structured Data | SHOULD   | Job posting markup    |

---

## Phase 5: Scale & Enhance

**Objective:** Higher quality data, admin tooling, and performance at scale.

### New ATS Adapters

| Adapter               | Priority | Companies            |
| --------------------- | -------- | -------------------- |
| Workday               | COULD    | Enterprise companies |
| Ashby                 | COULD    | Mid-market companies |
| Greenhouse (Extended) | SHOULD   | More boards          |
| Lever (Extended)      | SHOULD   | More companies       |

**Workday Challenges:**

- No public API
- Requires client-specific setup
- May need browser automation

### Admin Analytics

| Feature           | Priority | Description             |
| ----------------- | -------- | ----------------------- |
| Scrape Dashboard  | SHOULD   | Visualize scrape health |
| User Analytics    | COULD    | DAU/MAU, engagement     |
| Revenue Dashboard | COULD    | Subscription metrics    |

**Scrape Dashboard Mockup:**

```
┌─────────────────────────────────────────────────────────────┐
│  Scrape Health                                              │
├─────────────────────────────────────────────────────────────┤
│  Success Rate: 94%  │  Avg Jobs/Company: 245               │
│  Last 7 Days       │  Companies: 6 Active                  │
├─────────────────────────────────────────────────────────────┤
│  [████████████░░░░░░░]  94% Success                        │
│                                                             │
│  By Company:                                                │
│  Stripe    [███████████████] 98%  520 jobs                  │
│  Notion    [█████████████  ] 92%  180 jobs                 │
│  Figma     [████████████   ] 85%  145 jobs                  │
└─────────────────────────────────────────────────────────────┘
```

### Caching Strategy

| Endpoint           | Cache | TTL   |
| ------------------ | ----- | ----- |
| Job Search         | Redis | 60s   |
| Job Detail         | Redis | 5min  |
| Company List       | Redis | 1hr   |
| Referrer Directory | Redis | 10min |
| Admin Data         | None  | -     |

### Database Scaling

| Change             | Priority | Impact                    |
| ------------------ | -------- | ------------------------- |
| Read Replicas      | COULD    | Better search performance |
| Cursor Pagination  | SHOULD   | Handle 10k+ jobs          |
| Connection Pooling | MUST     | Better concurrency        |

### Advanced Features

| Feature        | Priority | Description                     |
| -------------- | -------- | ------------------------------- |
| Job Alerts     | COULD    | Email when matching jobs posted |
| CSV Export     | SHOULD   | Export applications             |
| Interview Prep | COULD    | AI-generated prep questions     |

---

## Feature Prioritization

### MoSCoW Analysis

#### Must Have (MVP+)

- [x] Match scoring algorithm
- [x] Email notifications (placeholder)
- [x] Stripe checkout
- [x] Request status tracking
- [x] Accept/decline flow
- [ ] Sentry integration
- [ ] Meta tags / SEO

#### Should Have

- [x] Candidate profile form
- [x] Weekly matching batch (internal API)
- [ ] Premium subscriptions
- [ ] Contact reveal
- [ ] Onboarding flow
- [ ] Load testing
- [ ] Admin analytics dashboard

#### Could Have

- [ ] Job alerts email
- [ ] Interview prep AI
- [ ] Workday adapter
- [ ] Browser extension
- [ ] Public job board
- [ ] Mobile app

#### Won't Have (This Phase)

- [ ] Video interviews
- [ ] Resume parsing AI
- [ ] Salary predictions

### RICE Scoring

Top candidates by RICE score:

| Feature             | Reach | Impact | Confidence | Effort | RICE Score |
| ------------------- | ----- | ------ | ---------- | ------ | ---------- |
| Stripe Checkout     | 500/m | High   | 90%        | 3      | 1,500      |
| Match Scoring       | 300/m | High   | 80%        | 5      | 960        |
| Email Notifications | 300/m | Medium | 70%        | 2      | 735        |
| Admin Dashboard     | 5/m   | High   | 90%        | 5      | 81         |
| Job Alerts          | 200/m | Medium | 60%        | 8      | 180        |

---

## Technical Debt

### Known Issues

| Issue                     | Severity | Fix                     |
| ------------------------- | -------- | ----------------------- |
| Scraper timeout too short | Medium   | Increase to 60s         |
| No retry logic            | Medium   | Add exponential backoff |
| FTS not optimized         | Low      | Add ranking function    |
| Missing indexes           | Low      | Add composite indexes   |

### Refactoring Needed

| Area       | Description                   |
| ---------- | ----------------------------- |
| API Routes | Consolidate similar endpoints |
| Components | Extract shared UI components  |
| Services   | Add better error handling     |
| Types      | Centralize shared types       |

### Documentation Gaps

| Doc             | Status       |
| --------------- | ------------ |
| API Contracts   | Partial      |
| Database Schema | Needs update |
| Deployment      | Missing      |

---

## Future Considerations

### Long-term Vision

#### Product Extensions

| Feature           | Timeline | Description                  |
| ----------------- | -------- | ---------------------------- |
| Browser Extension | Q3 2026  | Quick-add from any job board |
| Public Job Board  | Q3 2026  | SEO-optimized landing pages  |
| Mobile App        | Q4 2026  | Native iOS/Android apps      |
| AI Matching       | Q4 2026  | ML-based job recommendations |

#### Market Expansion

- **University partnerships**: Target career services
- **Enterprise**: White-label for recruiters
- **International**: Multi-language support

#### Revenue Model

- **Free tier**: 10 job applications/month
- **Premium ($19/mo)**: Unlimited apps + referrals
- **Referral fees**: $100-500 per successful referral
- **Enterprise**: Custom pricing

---

## Release Timeline

### Phase 3 Complete (Week 10-11) ✅

1. ✅ Matching engine (Week 10)
2. ✅ Referral payment flow (Week 11)
3. ✅ Request tracking (Week 11)

### Week 12 - Polish

1. Empty states
2. Contact reveal
3. Loading states
4. Error handling

### Phase 4 (Month 3) - In Progress

**Completed:**

- Admin dashboards with stats
- Admin layout with sidebar
- User management (list + detail)
- Job/Company/Referral management
- Admin switch buttons (EasyResume + NeatBoard)
- App switching flow

**Remaining:**

1. SEO optimization
2. Sentry integration
3. Deep linking
4. Admin user actions (suspend, role change)

### Medium-term (Month 4-6)

1. New ATS adapters
2. Advanced caching
3. Performance scaling

### Long-term (Month 7+)

1. Browser extension
2. Public job board
3. Mobile app

---

## Contributing

### How to Propose Features

1. **Create issue** on GitHub with:
   - Feature description
   - User benefit
   - Proposed implementation
   - Priority (MoSCoW)

2. **Discussion** in weekly sync

3. **Prioritization** by product team

4. **Implementation** assigned to milestone

### Code Contribution

1. Fork repository
2. Create feature branch
3. Write tests
4. Submit PR
5. Code review
6. Merge

---

## Appendix

### Reference Documents

- [PRD](./prd.md) - Product Requirements
- [Features Overview](./features-overview.md) - Technical specs
- [User Manual](./user-manual.md) - End user guide
- [Admin Manual](./admin-manual.md) - Admin guide
- [Scraper Documentation](./scraper.md) - ATS integration details

### Admin Portal Documentation

- [Admin Portal PRD](./admin-portal/01-prd.md) - Complete feature requirements
- [Admin Portal Tech Spec](./admin-portal/02-tech-spec.md) - Implementation details
- [Admin Portal Tasks](./admin-portal/03-developer-tasks.md) - Developer task breakdown
- [Admin Portal Index](./admin-portal/README.md) - Documentation overview

### External Resources

- [Greenhouse API Docs](https://developers.greenhouse.io/)
- [Lever API Docs](https://hire.lever.co/developers/)
- [Stripe Documentation](https://stripe.com/docs)
- [Next.js Docs](https://nextjs.org/docs)

---

_Roadmap last updated: February 2026_
