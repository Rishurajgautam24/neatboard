# NeatBoard Executive Summary

> High-level product overview for stakeholders, executives, and business leadership.

**Version:** 2.0  
**Last Updated:** February 2026

---

## 1. Product Overview

### 1.1 What is NeatBoard?

NeatBoard is an all-in-one career management platform that helps job seekers streamline their job search through three core capabilities:

1. **Resume Builder** - Create professional, ATS-optimized resumes with multiple templates
2. **Job Board** - Discover and track job opportunities from top companies
3. **Referral Network** - Connect directly with employees who can refer you

### 1.2 The Problem We Solve

**For Job Seekers:**

- Creating and tailoring resumes for each application is time-consuming
- Finding relevant job listings across multiple sources is overwhelming
- Getting referrals to hiring managers is difficult without personal connections

**For Employers & Referrers:**

- Quality candidates often get lost in Applicant Tracking Systems (ATS)
- Employee referral programs lack efficient matching mechanisms
- Companies need a steady pipeline of qualified candidates

---

## 2. Value Proposition

### 2.1 For Candidates

| Value              | Description                                                 |
| ------------------ | ----------------------------------------------------------- |
| **Save Time**      | Create master resume once, auto-tailor for each application |
| **Stand Out**      | Professional, ATS-optimized resumes that pass screening     |
| **Stay Organized** | Kanban-style application tracker keeps you focused          |
| **Get Referred**   | Direct connection to referrers at target companies          |
| **Smart Matching** | AI-powered matching suggests best referral opportunities    |

### 2.2 For Employers

| Value                  | Description                                     |
| ---------------------- | ----------------------------------------------- |
| **Quality Candidates** | Pre-screened candidates with verified skills    |
| **Faster Hiring**      | Reduce time-to-hire through referral channel    |
| **Cost Effective**     | Lower cost-per-hire than traditional job boards |
| **Data Insights**      | Analytics on candidate pipeline and referrals   |

### 2.3 For Referrers

| Value            | Description                                          |
| ---------------- | ---------------------------------------------------- |
| **Earn Rewards** | Monetary incentives for successful referrals         |
| **Help Others**  | Support promising candidates in their career journey |
| **Flexible**     | Accept or decline requests based on availability     |

---

## 3. Business Goals

### 3.1 Primary Objectives (2026)

| Goal                | Target          | Current    |
| ------------------- | --------------- | ---------- |
| Active Users        | 10,000          | Growing    |
| Jobs Available      | 10,000+         | ~1,300     |
| Partner Companies   | 25+             | 6          |
| Referrals Completed | 500/month       | Launching  |
| Revenue             | Self-sustaining | Investment |

### 3.2 Revenue Model

```
┌─────────────────────────────────────────────────────────────┐
│                    Revenue Streams                          │
├─────────────────────────────────────────────────────────────┤
│ 1. Premium Subscriptions (Candidates)                      │
│    - Resume AI optimization: $9.99/mo                      │
│    - Unlimited applications: $14.99/mo                    │
│    - Priority referrals: $19.99/mo                         │
│                                                             │
│ 2. Employer Services                                       │
│    - Featured job listings: $99/mo                         │
│    - Candidate search: $199/mo                             │
│    - Referral bounties: $500-$2000/hire                   │
│                                                             │
│ 3. Referral Payments (Marketplace)                         │
│    - Platform takes 15% of referral bounty                 │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Growth Strategy

```
Phase 1: Product-Market Fit          [COMPLETE]
  └─ Resume Builder MVP
  └─ Basic Job Board
  └─ 1,000+ active users

Phase 2: Scale User Base             [COMPLETE]
  └─ Application Tracker
  └─ Mobile Responsive
  └─ 5,000+ active users

Phase 3: Referral Marketplace        [COMPLETE]
  └─ Referrer Profiles
  └─ Matching Algorithm
  └─ Payment Integration (Stripe)
  └─ 10,000+ active users

Phase 4: Enterprise Features         [IN PROGRESS]
  └─ Admin Portal
  └─ Company Dashboard
  └─ Analytics
  └─ API Access
```

---

## 4. Product Features

### 4.1 Core Features

#### Resume Builder

- [x] Multiple professional templates (6 templates)
- [x] Section-based editing (Experience, Education, Skills, etc.)
- [x] Live preview
- [x] PDF export (React PDF)
- [x] Master resume + job-specific versions
- [x] Keyword analysis
- [x] Rich text formatting

#### Job Board

- [x] Job listings from scraped company career pages
- [x] Advanced filtering (location, type, experience)
- [x] Company profiles
- [x] Saved jobs
- [x] Job alerts (future)

#### Application Tracker

- [x] Kanban-style pipeline view
- [x] Drag-and-drop stage changes
- [x] Application notes
- [x] Interview reminders

#### Referral System

- [x] Referrer registration & verification
- [x] Anonymous referrer directory
- [x] Skill-based matching
- [x] Referral request workflow
- [x] Stripe payment integration

#### Admin Portal

- [x] User management (suspend, roles, delete)
- [x] Company management (activate/deactivate)
- [x] Job management (moderate listings)
- [x] Domain management
- [x] Audit logging
- [x] Platform settings

### 4.2 Feature Roadmap

| Feature                | Status      | Quarter |
| ---------------------- | ----------- | ------- |
| Admin Portal           | ✅ Complete | Q1 2026 |
| Employer Dashboard     | 🔲 Planned  | Q2 2026 |
| AI Resume Optimization | 🔲 Planned  | Q2 2026 |
| LinkedIn Import        | 🔲 Planned  | Q3 2026 |
| Interview Scheduling   | 🔲 Planned  | Q3 2026 |
| Mobile App             | 🔲 Planned  | Q4 2026 |

---

## 5. Market Opportunity

### 5.1 Target Market

**Primary:** Tech professionals (developers, designers, PMs)
**Secondary:** Recent graduates, career changers
**Tertiary:** Executive-level candidates

### 5.2 Market Size

| Segment           | TAM  | SAM   | SOM   |
| ----------------- | ---- | ----- | ----- |
| Job Board Market  | $30B | $5B   | $100M |
| Resume Services   | $3B  | $500M | $10M  |
| Referral Software | $2B  | $300M | $5M   |

### 5.3 Competitive Landscape

| Competitor   | Strengths       | Weaknesses        |
| ------------ | --------------- | ----------------- |
| LinkedIn     | Network effects | No resume builder |
| Indeed       | Scale           | Generic, crowded  |
| Resume.io    | Templates       | No job board      |
| ReferralHero | Referral focus  | No resume/JD      |

**NeatBoard Advantage:** All-in-one platform combining resume building, job discovery, and referrals.

---

## 6. Technical Summary

### 6.1 Technology Stack

| Component | Technology                         |
| --------- | ---------------------------------- |
| Frontend  | Next.js 16, React 19, Tailwind CSS |
| Backend   | Next.js API Routes, Server Actions |
| Database  | PostgreSQL, Prisma ORM             |
| Auth      | Better Auth                        |
| Payments  | Stripe                             |
| Email     | Resend                             |
| Caching   | Upstash Redis                      |

### 6.2 Key Integrations

| Integration    | Purpose             |
| -------------- | ------------------- |
| Greenhouse API | Job scraping        |
| Lever API      | Job scraping        |
| Stripe         | Payment processing  |
| Google OAuth   | Social login        |
| Resend         | Transactional email |

### 6.3 Platform Status

| Metric              | Value       |
| ------------------- | ----------- |
| Uptime Target       | 99.9%       |
| Page Load Target    | < 2 seconds |
| API Response Target | < 200ms     |
| Current Jobs        | ~1,300      |
| Current Companies   | 6           |

---

## 7. Risk Factors

| Risk                    | Mitigation                            |
| ----------------------- | ------------------------------------- |
| Job scraping dependence | Build direct employer partnerships    |
| User acquisition cost   | SEO, content marketing, referrals     |
| Payment compliance      | Use Stripe Connect                    |
| Competition             | Focus on differentiation (all-in-one) |

---

## 8. Success Metrics

### 8.1 KPIs

| Metric            | Definition               | Target |
| ----------------- | ------------------------ | ------ |
| DAU               | Daily Active Users       | 2,000  |
| MAU               | Monthly Active Users     | 10,000 |
| Resume Downloads  | PDFs exported/month      | 5,000  |
| Referral Requests | Requests submitted/month | 1,000  |
| Conversion Rate   | Free → Premium           | 5%     |
| NPS               | Net Promoter Score       | 50+    |

### 8.2 Funnel Metrics

```
┌─────────────────────────────────────────────────────────────┐
│                    User Funnel                             │
├─────────────────────────────────────────────────────────────┤
│ Visitor → Sign Up: 15%                                     │
│ Sign Up → Create Resume: 60%                              │
│ Create Resume → Apply to Job: 40%                          │
│ Apply → Request Referral: 20%                              │
│ Free → Premium: 5%                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. Contact & Resources

### 9.1 Documentation

- [Technical Architecture](./03-technical/architecture.md)
- [API Documentation](./04-api/overview.md)
- [User Manual](./07-manuals/user-manual.md)
- [Admin Manual](./07-manuals/admin-manual.md)

### 9.2 Team

- **Product Lead:** [Name]
- **Engineering Lead:** [Name]
- **Design Lead:** [Name]

### 9.3 Links

- **Production:** https://neatboard.com
- **Staging:** https://staging.neatboard.com
- **Repository:** https://github.com/anomalyco/neatboard
- **Support:** support@neatboard.com

---

## Appendix: Version History

| Version | Date     | Author | Changes                             |
| ------- | -------- | ------ | ----------------------------------- |
| 2.0     | Feb 2026 | Team   | Added Admin Portal, Referral System |
| 1.0     | 2024     | Team   | Initial release                     |

---

_This document is for internal use and stakeholder communication. For technical details, see the Technical Architecture document._
