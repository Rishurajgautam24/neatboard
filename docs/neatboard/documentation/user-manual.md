# NeatBoard User Manual

> Complete user guide for the NeatBoard job discovery and application tracking platform.

**Version:** 1.0  
**Last Updated:** February 21, 2026

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Job Discovery](#job-discovery)
3. [Saving Jobs](#saving-jobs)
4. [Application Tracker](#application-tracker)
5. [Referral Marketplace](#referral-marketplace)
6. [Keyboard Shortcuts](#keyboard-shortcuts)
7. [FAQ](#faq)
8. [Troubleshooting](#troubleshooting)
9. [Glossary](#glossary)

---

## Getting Started

### What is NeatBoard?

NeatBoard is a curated job board that helps you:

- **Discover jobs** from verified companies (Greenhouse, Lever)
- **Track applications** through a visual Kanban pipeline
- **Get referrals** from employees at top companies
- **Save jobs** for later review

### Access Requirements

NeatBoard is available to users with email addresses from partner organizations. If your email domain is not whitelisted, you may have limited access.

**To check your access:**

1. Try signing in with your Google account
2. If you see an "access denied" message, your domain may not be whitelisted

### Signing In

**Step-by-step:**

1. **Navigate to NeatBoard**

   Visit `/board/jobs` or click "Jobs" in the navigation

2. **Click Sign In**

   Located in the top-right corner of the header

3. **Choose Google Account**

   Select the Google account you want to use

4. **Grant Permissions**

   Allow NeatBoard to access your basic profile information

5. **Redirected to Jobs**

   After successful authentication, you'll be at the Jobs page

**First-time users:** You may see a welcome page to choose between EasyResume and NeatBoard.

### Navigation Overview

#### Desktop Navigation

The header contains:

| Link               | Location | Description                |
| ------------------ | -------- | -------------------------- |
| **NEATBOARD**      | Left     | Logo - click to go to Jobs |
| **Jobs**           | Nav      | Browse all job listings    |
| **Saved**          | Nav      | Your bookmarked jobs       |
| **Tracker**        | Nav      | Application pipeline       |
| **Refer**          | Nav      | Referral marketplace       |
| **Resume Builder** | Right    | Switch to EasyResume       |
| **Profile**        | Right    | Your account settings      |
| **Sign Out**       | Right    | Log out                    |

#### Mobile Navigation

On mobile devices, navigation appears as:

- **Bottom bar** with icons: Jobs, Saved, Tracker, Refer
- Tap any icon to navigate
- Active page is highlighted

### Understanding the Interface

#### Swiss Knife Design

NeatBoard uses a clean, paper-inspired design:

- **Background**: Cream-colored (`#fdfbf7`)
- **Text**: Dark ink for headings, graphite for body
- **Accent**: Orange highlights for important actions
- **Borders**: Subtle ash-colored lines

#### Typography

- **Headings**: Space Grotesk (bold, distinctive)
- **Body**: IBM Plex Mono (clean, readable)

---

## Job Discovery

### Browsing Jobs

The Jobs page (`/board/jobs`) displays all active job listings.

#### Job Card Information

Each job card shows:

```
┌─────────────────────────────────────────────┐
│  Senior Software Engineer                    │
│  @ Stripe                                   │
│                                              │
│  Remote · Full-time · Senior                │
│                                              │
│  Posted Jan 15    [Save] [Track]            │
└─────────────────────────────────────────────┘
```

**Fields explained:**

| Field    | Description                                     |
| -------- | ----------------------------------------------- |
| Title    | Job position (e.g., "Senior Software Engineer") |
| Company  | Company name (e.g., "Stripe")                   |
| Location | City/region or "Remote"                         |
| Type     | Full-time, Part-time, Contract, Internship      |
| Level    | Entry, Mid, Senior, Lead, Executive             |
| Posted   | Days/weeks ago when posted                      |

#### Pagination

Jobs are shown 20 per page.

- **Next page**: Click "Next" or page number
- **Previous**: Click "Previous" or page number
- **Mobile**: Swipe or use pagination controls

### Searching Jobs

The search bar at the top of the Jobs page performs full-text search.

#### How Search Works

Search looks through:

- Job titles
- Job descriptions

**Example searches:**

| Query             | Results                       |
| ----------------- | ----------------------------- |
| `react`           | Jobs with "React" anywhere    |
| `senior engineer` | Jobs with both words          |
| `remote python`   | Remote jobs mentioning Python |

#### Using Search

1. **Type your query** in the search bar

   ```
   [Search jobs...        ] [Search]
   ```

2. **Press Enter** or click Search button

3. **View results** - only matching jobs appear

4. **Clear search** - click X or remove text

#### Search Tips

- **Be specific**: "React TypeScript" vs. "programming"
- **Use skills**: "Python", "SQL", "AWS"
- **Combine terms**: "senior remote data engineer"
- **Case insensitive**: "react" finds "React" and "REACT"

### Filtering Jobs

Filters narrow results to jobs matching specific criteria.

#### Available Filters

| Filter            | Options                                               | Description      |
| ----------------- | ----------------------------------------------------- | ---------------- |
| **Location Type** | Remote, Hybrid, On-site                               | Work arrangement |
| **Job Type**      | Full-time, Part-time, Contract, Internship, Freelance | Employment type  |
| **Experience**    | Entry, Mid, Senior, Lead, Executive                   | Career level     |
| **Company**       | [List of companies]                                   | Specific company |
| **Posted After**  | [Date picker]                                         | Newer than date  |

#### Applying Filters

**Desktop:**

1. Find filter dropdowns below search bar
2. Select desired options
3. Click "Apply Filters"
4. Results update

**Mobile:**

1. Tap "Filters" button
2. Select options in modal
3. Tap "Apply"
4. Results update

#### Filter Examples

**Example 1: Find remote engineering jobs**

```
Location Type: Remote
Job Type: Full-time
Experience: Senior
```

**Example 2: Recent startup jobs**

```
Company: [Select startups]
Posted After: [Last 7 days]
```

#### Clearing Filters

- **Single filter**: Select "All" or clear the dropdown
- **All filters**: Click "Clear All" button

### Viewing Job Details

Click any job card to see the full job posting.

#### Job Detail Page

```
┌─────────────────────────────────────────────────────────────┐
│ ← Back to jobs                                             │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │  Senior Software Engineer                                │ │
│ │  @ Stripe                     [Track] [Save] [Apply]   │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │  Remote · Full-time · Senior                            │ │
│ │  Engineering                                           │ │
│ │  Posted January 15, 2026                               │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │  About this role                                       │ │
│ │ ───────────────────────────────────────────────────── │ │
│ │                                                         │ │
│ │  [Full job description HTML rendered here]             │ │
│ │                                                         │ │
│ │  Requirements:                                         │ │
│ │  - 5+ years of experience                             │ │
│ │  - Proficiency in React, TypeScript                    │ │
│ │  - Experience with distributed systems                 │ │
│ │                                                         │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

#### Job Detail Fields

| Field            | Description                             |
| ---------------- | --------------------------------------- |
| **Title**        | Position name                           |
| **Company**      | Employer name with link to company jobs |
| **Location**     | Work location (Remote/Hybrid/On-site)   |
| **Type**         | Employment type                         |
| **Level**        | Experience level                        |
| **Department**   | Team or department                      |
| **Posted**       | Publication date                        |
| **Description**  | Full job posting (HTML rendered)        |
| **Requirements** | Listed qualifications                   |

### Applying to Jobs

NeatBoard doesn't process applications directly - it links to company career pages.

#### How to Apply

1. **Find a job** you're interested in
2. **Click the job** to open detail page
3. **Click "Apply"** button
4. **New tab opens** to company's career site
5. **Complete application** on company site

**Important:** Your application is submitted to the company, not NeatBoard.

#### Application Tips

- Use the "Track" button before applying to add to your tracker
- Note the job ID or save the job for reference
- Return to NeatBoard to track your application status

---

## Saving Jobs

Save jobs you want to revisit later.

### Saving a Job

**Method 1: From Job Card**

1. Browse jobs on the main listing page
2. Hover over or click the bookmark icon on a job card
3. Icon fills in to show saved

**Method 2: From Job Detail**

1. Open any job detail page
2. Click the "Save" button
3. Button shows "Saved" state

### Viewing Saved Jobs

1. Click "Saved" in the navigation
2. See all your bookmarked jobs

**Saved jobs page** (`/board/saved`) shows:

- All saved jobs in a list
- Original job details
- When you saved each job
- Links to view full details

### Removing Saved Jobs

**Method 1: From Saved List**

1. Go to Saved jobs page
2. Click the filled bookmark icon
3. Job is removed

**Method 2: From Job Detail**

1. Open the job detail
2. Click "Saved" button
3. Job is removed

### Saved Jobs Use Cases

- Research companies before applying
- Keep track of interesting roles
- Compare multiple job offers
- Return to jobs when ready to apply

---

## Application Tracker

Track your job applications through the hiring process with a visual Kanban board.

### Overview

The Tracker page (`/board/tracker`) shows your applications organized by stage.

```
┌─────────────┬─────────────┬─────────────┬─────────────┬───────────┬────────────┐
│  APPLIED    │PHONE_SCREEN │  INTERVIEW  │    OFFER    │ REJECTED  │ WITHDRAWN  │
├─────────────┼─────────────┼─────────────┼─────────────┼───────────┼────────────┤
│ ┌─────────┐ │             │ ┌─────────┐ │             │ ┌─────────┐│            │
│ │ Stripe  │ │             │ │ Notion  │ │             │ │ Airbnb  ││            │
│ │ Eng     │ │             │ │ PM      │ │             │ │ Eng     ││            │
│ └─────────┘ │             │ └─────────┘ │             │ └─────────┘│            │
│ ┌─────────┐ │             │             │             │            │            │
│ │ Figma   │ │             │             │             │            │            │
│ │ Design  │ │             │             │             │            │            │
│ └─────────┘ │             │             │             │            │            │
└─────────────┴─────────────┴─────────────┴─────────────┴───────────┴────────────┘
         + Add Application
```

### Pipeline Stages

| Stage            | Description           | When to Use                   |
| ---------------- | --------------------- | ----------------------------- |
| **Applied**      | Application submitted | After applying to a job       |
| **Phone Screen** | Initial screening     | After scheduling first call   |
| **Interview**    | Interview process     | During interview rounds       |
| **Offer**        | Received offer        | After receiving written offer |
| **Rejected**     | Not moving forward    | After company declines        |
| **Withdrawn**    | You withdrew          | If you declined to proceed    |

### Adding Applications

#### From a Job Listing

The easiest way to add an application:

1. Find a job on the Jobs page
2. Click "Track" button on the job card

   **OR**

3. Open job detail page
4. Click "Track" button

The application is created:

- Job linked automatically
- Stage: Applied
- Applied Date: Today

#### Manually (External Jobs)

For jobs not in NeatBoard:

1. Go to Tracker page
2. Click "Add Application" button
3. Fill the form:

```
┌─────────────────────────────────────┐
│  Add Application                    │
├─────────────────────────────────────┤
│  Job Title *                       │
│  [________________________]         │
│                                     │
│  Company *                         │
│  [________________________]         │
│                                     │
│  Job Posting URL                   │
│  [________________________]        │
│                                     │
│  Applied Date                      │
│  [________________]                │
│                                     │
│  Notes                             │
│  [________________________]         │
│  [________________________]        │
│                                     │
│  [Cancel]    [Add Application]     │
└─────────────────────────────────────┘
```

4. Click "Add Application"

### Moving Applications

#### Drag and Drop (Desktop)

1. Click and hold an application card
2. Drag to desired stage column
3. Release to drop
4. Stage is updated

#### Using Detail Panel

1. Click an application card
2. Detail panel opens on the right
3. Find the "Stage" dropdown
4. Select new stage
5. Panel closes, card moves

### Application Details

Click any application card to open the detail panel.

#### Detail Panel Fields

| Field          | Description            | Editable?      |
| -------------- | ---------------------- | -------------- |
| Job Title      | Position applied for   | No             |
| Company        | Employer name          | No             |
| Stage          | Current pipeline stage | Yes            |
| Applied Date   | When you applied       | No             |
| Follow-up Date | Reminder date          | Yes            |
| Notes          | Your notes             | Yes (autosave) |

#### Notes with Autosave

1. Click into notes field
2. Type your notes
3. **Auto-saves after 2 seconds** of inactivity
4. No save button needed

**Notes are great for:**

- Interview questions to prepare
- Contact names
- Compensation discussions
- Timeline notes
- Follow-up tasks

#### Setting Follow-up Dates

1. Open application detail
2. Find "Follow-up Date" field
3. Select a date
4. Date appears on application card

**Use for:**

- When to follow up after applying
- Interview thank-you reminders
- Offer deadline tracking

### Stage History

Track every stage change with timestamps.

**View history:**

1. Open application detail
2. Click "Stage History" link
3. See timeline:

```
Stage History (4 changes)

Feb 15, 2026 10:30 AM
  New → Applied

Feb 18, 2026 2:15 PM
  Applied → Phone Screen

Feb 22, 2026 9:00 AM
  Phone Screen → Interview

Feb 25, 2026 3:45 PM
  Interview → Offer
```

### Deleting Applications

**Warning:** Deleted applications cannot be recovered.

1. Open application detail
2. Scroll to bottom
3. Click "Delete Application"
4. Confirm in dialog

### Best Practices

#### For Tracking Success

- **Add early**: Track applications immediately after applying
- **Update stages**: Move cards as status changes
- **Use notes**: Document important details
- **Set follow-ups**: Never miss a deadline
- **Review weekly**: Check tracker regularly

#### Common Workflows

**After applying:**

1. Click "Track" on job
2. Add any initial notes

**After phone screen:**

1. Open application
2. Change stage to "Phone Screen"
3. Add interviewer names to notes
4. Set follow-up for 1 week

**After interview:**

1. Move to "Interview"
2. Document questions asked
3. Note any next steps

**After offer:**

1. Move to "Offer"
2. Record salary/benefits in notes
3. Set decision deadline

---

## Referral Marketplace

Connect with employees at top companies who can refer you.

### Overview

The Referral Marketplace connects candidates with verified referrers at partner companies.

**Benefits of referrals:**

- Higher chance of interview (referrals are 40% more likely to get interview)
- Internal advocate at the company
- Faster hiring process

### Browsing Referrers

1. Click "Refer" in navigation
2. Or go directly to `/board/referrals`

#### Referrer Directory

The page shows available referrers:

```
┌──────────────────────────────────────────────────────────┐
│  Filter: [All Companies ▼] [All Skills ▼] [Apply]      │
├──────────────────────────────────────────────────────────┤
│  5 referrers available                                   │
├──────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────────────────────┐  │
│ │  Stripe                                              │  │
│ │  Senior Software Engineer                            │  │
│ │                                                      │  │
│ │  React TypeScript Python                            │  │
│ │                                                      │  │
│ │  Experience: 3-7 years              [3 slots]       │  │
│ └────────────────────────────────────────────────────┘  │
│ ┌────────────────────────────────────────────────────┐  │
│ │  Notion                                             │  │
│ │  Product Manager                                     │  │
│ │                                                      │  │
│ │  Product Strategy User Research                      │  │
│ │                                                      │  │
│ │  Experience: 5-10 years           [Full]           │  │
│ └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

#### Understanding Referrer Cards

| Field      | Description                             |
| ---------- | --------------------------------------- |
| Company    | Where referrer works                    |
| Title      | Their role (anonymized - no name shown) |
| Skills     | What they can refer for                 |
| Experience | Years of experience they prefer         |
| Slots      | Referral spots remaining this month     |

#### Filtering Referrers

**Filter by Company:**

1. Select company from dropdown
2. Click "Filter"
3. Only referrers from that company show

**Filter by Skill:**

1. Select skill from dropdown
2. Click "Filter"
3. Only referrers with that skill show

**Combine filters:**

1. Select company AND skill
2. Click "Filter"
3. Most specific results

### Viewing Referrer Details

Click any referrer card to see full profile.

```
┌─────────────────────────────────────────────────────────┐
│  ← Back to directory                                   │
│ ┌─────────────────────────────────────────────────────┐ │
│ │  Stripe                        [3 slots available]│ │
│ │  Senior Software Engineer                           │ │
│ │  Engineering                                        │ │
│ ├─────────────────────────────────────────────────────┤ │
│ │  Target Skills                                      │ │
│ │  ─────────────────────────────────────────────────│ │
│ │  [React] [TypeScript] [Python] [Node.js]          │ │
│ │                                                     │ │
│ │  Experience: 3-7 years                             │ │
│ │  Monthly Limit: 5 referrals                         │ │
│ │                                                     │ │
│ │  Additional Notes                                   │ │
│ │  ─────────────────────────────────────────────────│ │
│ │  Happy to refer strong candidates in fintech or    │ │
│ │  payments space.                                   │ │
│ │                                                     │ │
│ │  [View LinkedIn Profile]                          │ │
│ └─────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────┐ │
│ │  [        Request Referral         ]               │ │
│ │  You'll be connected after they accept             │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Requesting a Referral

1. Find a referrer you're interested in
2. Open their detail page
3. Click "Request Referral"
4. Wait for their response

**Requirements:**

- Must be logged in
- Referrer must have available slots
- No pending request already exists

**Note:** Referral requests may require payment for free users. Premium subscribers get free requests.

### Tracking Your Requests

After requesting a referral, you can track its status:

1. Go to **Referrals** → **My Requests** (or click "My Requests" in the navigation)
2. View all your requests with status:
   - **Pending**: Awaiting referrer response
   - **Accepted**: Referrer approved your request
   - **Declined**: Referrer declined
   - **Referral Submitted**: Referrer submitted your application
   - **Completed**: You got the job!

### Creating Your Candidate Profile

To get matched with referrers automatically:

1. Go to **Profile** in the navigation
2. Add your skills, experience, and target companies
3. Enable notifications to be alerted of new matches

Your profile is used by the matching engine to find referrers who need candidates with your skills.

### Becoming a Referrer

If you work at a partner company, you can become a referrer.

#### Registration Flow

1. Click "Refer" in navigation
2. Click "Become a Referrer"
3. Fill your profile:

```
┌─────────────────────────────────────────────────────────┐
│  Register as a Referrer                                │
├─────────────────────────────────────────────────────────┤
│  Company *                                             │
│  [Select your company________________________]          │
│                                                         │
│  Job Title *                                           │
│  [Your job title__________________________]           │
│                                                         │
│  Department                                            │
│  [e.g. Engineering_________________________]           │
│                                                         │
│  LinkedIn URL                                          │
│  [https://linkedin.com/in/...__________]             │
│                                                         │
│  Target Skills *                                        │
│  [Add skills________________________]                 │
│  [React] [+]                                           │
│  [Python] [+]                                          │
│                                                         │
│  Min Years Experience    Max Years Experience        │
│  [3]                      [7]                         │
│                                                         │
│  Monthly Limit (referrals per month)                   │
│  [5]                                                  │
│                                                         │
│  Notes                                                 │
│  [Any criteria or notes...________________]           │
│                                                         │
│  [Cancel]           [Submit for Verification]         │
└─────────────────────────────────────────────────────────┘
```

4. Submit for verification

#### Verification Process

1. **Submitted**: Your application is pending review
2. **Admin reviews**: Our team verifies your employment
3. **Approved**: You become a verified referrer
4. **Active**: You can receive referral requests

#### Managing Your Profile

After verification:

- **Toggle availability**: Turn profile on/off
- **Update criteria**: Change skills, experience range
- **Change limit**: Adjust monthly referrals
- **View requests**: See incoming requests (future)

---

## Keyboard Shortcuts

Use these shortcuts for faster navigation:

| Key   | Action                             |
| ----- | ---------------------------------- |
| `S`   | Save current job (on detail page)  |
| `T`   | Track current job (on detail page) |
| `/`   | Focus search bar                   |
| `Esc` | Close detail panel                 |
| `←`   | Previous page                      |
| `→`   | Next page                          |

---

## FAQ

### General

**Q: Is NeatBoard free?**
A: Yes, job discovery and application tracking are free. Premium features (some referral requests) may require payment.

**Q: Why can't I access certain features?**
A: Some features require sign-in. Ensure you're logged in with a whitelisted domain account.

**Q: How do I switch between NeatBoard and EasyResume?**
A: Use the "Resume Builder" link in the header to switch products.

### Jobs

**Q: Where do jobs come from?**
A: Jobs are fetched directly from company ATS systems (Greenhouse, Lever). We don't scrape websites.

**Q: How often are jobs updated?**
A: Jobs are scraped every 6 hours. New jobs appear automatically.

**Q: A job shows as "inactive" - what does that mean?**
A: The company has removed the job posting. It may be filled or expired.

**Q: Can I apply directly through NeatBoard?**
A: No - clicking "Apply" takes you to the company's career page where you complete their application.

**Q: How do I report a bad job listing?**
A: Contact support with the job ID and issue description.

### Application Tracker

**Q: Who can see my applications?**
A: Only you. Applications are private to your account.

**Q: Can I add jobs I applied to before discovering NeatBoard?**
A: Yes - use "Add Application" to manually add past applications.

**Q: What happens if I delete an application?**
A: It's permanently removed. This cannot be undone.

**Q: Can I export my applications?**
A: CSV export is planned for a future update.

### Referrals

**Q: How do referrals work?**
A: A referrer submits your application internally at their company, which typically increases interview chances.

**Q: How much do referrals cost?**
A: Free users may pay per request. Premium subscribers get unlimited free requests.

**Q: What if a referrer doesn't respond?**
A: You can request other referrers. Unanswered requests may auto-expire after time.

**Q: Can I become a referrer?**
A: Yes - register through the "Refer" section if you work at a partner company.

---

## Troubleshooting

### Common Issues

#### Can't Sign In

**Problem:** Google sign-in fails or shows error

**Solutions:**

1. Clear browser cookies and try again
2. Use incognito/private window
3. Ensure using correct Google account
4. Check if your domain is whitelisted

#### Jobs Not Loading

**Problem:** Jobs page shows empty or error

**Solutions:**

1. Refresh the page
2. Clear browser cache
3. Check internet connection
4. Try different browser

#### Can't Save Job

**Problem:** Save button doesn't work

**Solutions:**

1. Ensure you're signed in
2. Try refreshing page
3. Check for error message
4. Contact support if persists

#### Drag and Drop Not Working

**Problem:** Can't move application cards

**Solutions:**

1. Use detail panel to change stage instead
2. Ensure using desktop (may not work on mobile)
3. Try different browser

#### Referrer Not Available

**Problem:** "Request Referral" button disabled

**Causes:**

- No slots available this month
- Already have pending request
- Referrer deactivated profile

**Solutions:**

1. Check back next month
2. Find different referrer
3. Try other positions at same company

### Error Messages

| Error                    | Meaning              | Solution        |
| ------------------------ | -------------------- | --------------- |
| "Domain not whitelisted" | Email not authorized | Contact admin   |
| "Unauthorized"           | Need to sign in      | Log in          |
| "Not found"              | Item doesn't exist   | Check URL       |
| "Server error"           | Something broke      | Try again later |

### Getting Help

- **Bug reports**: Use GitHub issues
- **Feature requests**: Submit feedback
- **Support email**: support@neatboard.com

---

## Glossary

| Term              | Definition                                                                |
| ----------------- | ------------------------------------------------------------------------- |
| **ATS**           | Applicant Tracking System - software companies use to manage job postings |
| **Application**   | Your submission for a job position                                        |
| **Candidate**     | Job seeker (you)                                                          |
| **Dashboard**     | Main overview page                                                        |
| **Deduplication** | Preventing duplicate job listings                                         |
| **FTS**           | Full-Text Search - searching all text content                             |
| **Greenhouse**    | Popular ATS platform                                                      |
| **Hybrid**        | Part remote, part office work                                             |
| **Job Card**      | Summary display of a job listing                                          |
| **Kanban**        | Visual board with columns and cards                                       |
| **Lever**         | Popular ATS platform                                                      |
| **On-site**       | Working from office                                                       |
| **Pipeline**      | The stages of your job applications                                       |
| **Referrer**      | Employee who refers candidates                                            |
| **Remote**        | Working from anywhere                                                     |
| **Saved Job**     | Bookmark for later                                                        |
| **Scrape**        | Fetching jobs from ATS APIs                                               |
| **Tracker**       | Application management tool                                               |

---

## Contact & Support

**Need help?**

- 📧 Email: support@neatboard.com
- 💬 Discord: [Join our community](https://discord.gg/neatboard)
- 🐛 Bugs: [Report on GitHub](https://github.com/neatboard/issues)

---

_Last updated: February 2026_
