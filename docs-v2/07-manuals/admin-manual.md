# Admin Manual

> Complete guide for NeatBoard administrators.

**Version:** 2.0  
**Last Updated:** February 2026

---

## Table of Contents

1. [Accessing Admin Portal](#1-accessing-admin-portal)
2. [Dashboard](#2-dashboard)
3. [User Management](#3-user-management)
4. [Company Management](#4-company-management)
5. [Job Management](#5-job-management)
6. [Domain Management](#6-domain-management)
7. [Referrer Management](#7-referrer-management)
8. [Audit Logs](#8-audit-logs)
9. [Platform Settings](#9-platform-settings)

---

## 1. Accessing Admin Portal

### 1.1 Admin Access

To access the admin portal:

1. Log in to NeatBoard
2. Click your profile icon in the top right
3. Click **Switch to Admin**
4. You'll be redirected to `/admin/dashboard`

_Note: Only users with ADMIN role can access the admin portal._

### 1.2 Navigation

The admin sidebar includes:

| Section   | Description                      |
| --------- | -------------------------------- |
| Dashboard | Platform overview and statistics |
| Users     | Manage user accounts             |
| Companies | Manage employer companies        |
| Jobs      | Moderate job listings            |
| Referrers | Approve/manage referrers         |
| Referrals | View all referral requests       |
| Scrape    | Monitor job scraping             |
| Domains   | Manage allowed email domains     |
| Audit     | View admin action logs           |
| Settings  | Platform configuration           |

---

## 2. Dashboard

The admin dashboard provides an overview of platform health:

```
┌─────────────────────────────────────────────────────────┐
│  Platform Overview                                       │
├─────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │  Users   │ │ Companies│ │   Jobs   │ │ Referrals │ │
│  │   523    │ │    12    │ │  1,340   │ │    89    │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│                                                         │
│  ┌──────────────────────────────────────────────────┐ │
│  │  Recent Activity                                 │ │
│  │  • New user: john@email.com                     │ │
│  │  • New job: Senior Dev at Google               │ │
│  │  • Referral completed: $500                    │ │
│  └──────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 2.1 Statistics Cards

| Metric          | Description                  |
| --------------- | ---------------------------- |
| Total Users     | All registered users         |
| Active Users    | Users active in last 30 days |
| Total Companies | All companies on platform    |
| Active Jobs     | Current job listings         |
| Total Referrals | All referral requests        |

---

## 3. User Management

### 3.1 Viewing Users

Navigate to **Users** to see all registered users.

You can:

- Search by name or email
- Filter by role (Candidate, Referrer, Admin)
- Filter by status (Active, Suspended)

### 3.2 User Details

Click on any user to view their profile:

- Basic info (name, email, role)
- Activity (applications, saved jobs)
- Profile details (if candidate or referrer)
- Account status

### 3.3 User Actions

From the user detail page, you can:

| Action          | Description                                         |
| --------------- | --------------------------------------------------- |
| **Suspend**     | Temporarily disable user access                     |
| **Unsuspend**   | Re-enable suspended user                            |
| **Change Role** | Modify user role (CANDIDATE, REFERRER, BOTH, ADMIN) |
| **Delete**      | Permanently delete user                             |

### 3.4 User Roles

| Role      | Capabilities                        |
| --------- | ----------------------------------- |
| CANDIDATE | Create resumes, apply to jobs       |
| REFERRER  | Receive referrals, refer candidates |
| BOTH      | All candidate + referrer features   |
| ADMIN     | Full platform access                |

---

## 4. Company Management

### 4.1 Viewing Companies

Navigate to **Companies** to see all companies.

Shows:

- Company name
- ATS type (Greenhouse, Lever, etc.)
- Number of jobs
- Status (Active/Inactive)

### 4.2 Company Details

Click on a company to view:

- Full details (name, industry, ATS info)
- Job listings
- Referrer profiles
- Statistics

### 4.3 Company Actions

| Action         | Description                 |
| -------------- | --------------------------- |
| **Deactivate** | Hide company from job board |
| **Reactivate** | Restore company visibility  |

---

## 5. Job Management

### 5.1 Viewing Jobs

Navigate to **Jobs** to see all job listings.

Filter by:

- Company
- Status (Active/Inactive)
- Search by title

### 5.2 Job Details

Click on a job to view:

- Full job description
- Company info
- Application count
- Saved count

### 5.3 Job Actions

| Action         | Description            |
| -------------- | ---------------------- |
| **Deactivate** | Remove from job board  |
| **Reactivate** | Restore job visibility |
| **Delete**     | Permanently remove     |

---

## 6. Domain Management

### 6.1 Purpose

Domain management controls which email domains can register on the platform.

### 6.2 Adding Domains

1. Navigate to **Domains**
2. Enter domain (e.g., `company.com`)
3. Optionally add a label (e.g., "Acme Corp")
4. Click **Add Domain**

### 6.3 Managing Domains

| Action             | Description                    |
| ------------------ | ------------------------------ |
| **Enable/Disable** | Temporarily allow/block domain |
| **Delete**         | Remove domain permanently      |

---

## 7. Referrer Management

### 7.1 Verifying Referrers

Users who want to become referrers must be verified:

1. Navigate to **Referrers**
2. Find pending verification requests
3. Review their profile
4. Click **Approve** or **Reject**

### 7.2 Referrer Statuses

| Status   | Description                   |
| -------- | ----------------------------- |
| PENDING  | Awaiting admin verification   |
| VERIFIED | Can receive referral requests |
| REJECTED | Verification denied           |

### 7.3 Managing Referrers

| Action           | Description          |
| ---------------- | -------------------- |
| **View Profile** | See referrer details |
| **Suspend**      | Temporarily disable  |
| **Reactivate**   | Restore access       |

---

## 8. Audit Logs

### 8.1 Purpose

All admin actions are logged for accountability.

### 8.2 Viewing Logs

Navigate to **Audit** to see:

- Timestamp
- Admin who performed action
- Action type
- Target (user, job, company, etc.)
- Details

### 8.3 Logged Actions

| Action              | Description               |
| ------------------- | ------------------------- |
| USER_SUSPENDED      | User account suspended    |
| USER_UNSUSPENDED    | User account unsuspended  |
| USER_ROLE_CHANGED   | User role modified        |
| USER_DELETED        | User deleted              |
| COMPANY_DEACTIVATED | Company deactivated       |
| COMPANY_REACTIVATED | Company reactivated       |
| JOB_DEACTIVATED     | Job deactivated           |
| JOB_REACTIVATED     | Job reactivated           |
| JOB_DELETED         | Job deleted               |
| SETTINGS_UPDATED    | Platform settings changed |

---

## 9. Platform Settings

### 9.1 Settings Overview

Navigate to **Settings** to configure platform behavior:

| Setting                  | Description                   |
| ------------------------ | ----------------------------- |
| Platform Name            | Display name                  |
| Support Email            | Contact for support           |
| Default Referral Price   | Default payment for referrals |
| Max Referrers Per User   | Referral limit                |
| Enable Referral Payments | Toggle payment feature        |
| Scrape Schedule          | Cron for job scraping         |
| Email Notifications      | Toggle email alerts           |

### 9.2 Editing Settings

1. Navigate to **Settings**
2. Modify desired values
3. Click **Save Settings**

---

## Security Best Practices

### Account Security

1. **Use strong passwords** - Minimum 12 characters
2. **Enable 2FA** - If available
3. **Review audit logs** - Check regularly for suspicious activity

### Data Privacy

1. **Minimize data collection** - Only collect what's needed
2. **Respect user consent** - Honor data deletion requests
3. **Secure backups** - Encrypt database backups

### Access Control

1. **Principle of least privilege** - Only grant necessary access
2. **Regular audits** - Review admin accounts quarterly
3. **Immediate deprovision** - Remove access when admin leaves

---

## Troubleshooting

### Can't access admin portal?

- Verify your account has ADMIN role
- Contact another admin to check your status

### Actions not working?

- Check audit log for errors
- Verify database connectivity
- Contact technical support

---

## Need Help?

- **Technical Support:** tech@neatboard.com
- **Documentation:** [docs.neatboard.com](https://docs.neatboard.com)

---

_Last updated: February 2026_
