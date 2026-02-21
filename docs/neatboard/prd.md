Good. Now we define product properly.

Below is the **Product Requirements Document for MVP Phase 1**.
Scope: Job Aggregation + Discovery only.

No referrals.
No payments.
No tracking pipeline.

---

# Product Requirements Document

## Job Aggregation and Discovery Platform

Version 1.0
Status: MVP
Target Launch: 8 Weeks

---

# 1. Executive Summary

The product is a curated job board for domain restricted users.

It aggregates jobs directly from company ATS systems.
It provides clean search, filters, and save functionality.

The focus is reliability, speed, and quality over volume.

---

# 2. Problem Statement

Job seekers face:

• Fragmented job sources
• Duplicate listings
• Outdated jobs
• Poor filtering
• No curated access

Most aggregators scrape loosely structured pages.

This causes:

• Inaccurate data
• Broken links
• Low trust

We solve this by:

• Integrating structured ATS APIs
• Normalizing job data
• Deduplicating listings
• Restricting access to verified domains

---

# 3. Objectives

Primary Objectives:

• Aggregate 10,000 active jobs within 3 months
• Maintain less than 5 percent duplicate rate
• Deliver search results under 2 seconds
• Achieve 1,000 active users

Secondary Objectives:

• Achieve 30 percent weekly retention
• 40 percent users save at least 3 jobs

---

# 4. Target Users

## Primary Users

Domain authorized job seekers.

Characteristics:

• Early career professionals
• Tech and product roles
• Actively applying

## User Needs

• Fast search
• Accurate filters
• Direct company apply links
• Clean UI
• Save jobs

---

# 5. MVP Scope

## Included

Authentication via Google
Domain whitelist restriction
Company dataset onboarding
Automated scraping via ATS APIs
Job normalization
Deduplication
Job listing page
Search and filters
Job detail page
Save jobs feature

## Excluded

Application tracking
Referral marketplace
Premium plans
Admin analytics dashboard
Advanced ranking algorithm

---

# 6. Core Features

## 6.1 Authentication

Users sign in with Google.

System extracts email domain.

If domain not whitelisted:

Access denied.

Acceptance Criteria:

• User logs in successfully
• Unauthorized domains blocked
• Session persists securely

Priority: P0

---

## 6.2 Company Import

Admin seeds companies manually.

Fields:

• Company name
• Career page URL
• ATS type

Acceptance Criteria:

• Companies stored correctly
• ATS type drives scraper logic

Priority: P0

---

## 6.3 Job Aggregation

System fetches jobs from:

• Greenhouse
• Lever

Runs every 6 hours.

Acceptance Criteria:

• Jobs inserted or updated
• No duplicate rows
• Inactive jobs marked

Priority: P0

---

## 6.4 Job Listing Page

Display paginated list of jobs.

Card includes:

• Title
• Company
• Location
• Posted date
• Employment type

Acceptance Criteria:

• Loads under 3 seconds
• Pagination works
• Jobs sorted by posted date

Priority: P0

---

## 6.5 Search

Keyword search across:

• Title
• Description

Filters:

• Location
• Employment type
• Company
• Posted date

Acceptance Criteria:

• Returns relevant results
• Works with combined filters
• Response under 2 seconds

Priority: P0

---

## 6.6 Job Detail Page

Displays:

• Full description
• Requirements
• Apply button
• Save button

Acceptance Criteria:

• Correct job data displayed
• External apply link opens correctly

Priority: P0

---

## 6.7 Save Job

Authenticated users save jobs.

Acceptance Criteria:

• Save persists
• User sees saved jobs list
• Cannot duplicate save

Priority: P1

---

# 7. User Flows

## 7.1 Login Flow

User clicks login.
Google OAuth screen.
Domain validated.
User redirected to /jobs.

---

## 7.2 Browse Flow

User lands on /jobs.
Scrolls or paginates.
Applies filters.
Clicks job card.
Views detail page.

---

## 7.3 Save Flow

User clicks save.
System stores relation.
Saved list updated.

---

# 8. Non Functional Requirements

Performance:

Search under 2 seconds
Page load under 3 seconds

Availability:

99 percent uptime target for MVP

Security:

JWT in HTTP only cookies
Domain restriction enforced

Scalability:

Support 100k job records
Support 5k users

---

# 9. Success Metrics

Acquisition:

• 1,000 registered users in 3 months

Engagement:

• 40 percent users save jobs
• 3 average sessions per week

Retention:

• 30 percent weekly active retention

Data Quality:

• Duplicate rate under 5 percent
• Scrape success above 90 percent

---

# 10. Constraints

• Limited initial ATS integrations
• No manual job posting
• No employer dashboard

---

# 11. Risks

Risk: ATS API structure changes
Mitigation: Modular scraper adapters

Risk: Low initial job volume
Mitigation: Prioritize high hiring companies

Risk: Slow search
Mitigation: Index tuning

---

# 12. Milestones

Week 1
Auth and DB setup

Week 2
Company seeding

Week 3
Greenhouse integration

Week 4
Lever integration

Week 5
Search and filters

Week 6
Save jobs

Week 7
Performance tuning

Week 8
Launch

---

# 13. Definition of MVP Completion

• Scraper stable for 7 days
• At least 10 companies integrated
• 10,000 active jobs stored
• Search stable under load
• No critical auth failures

