# Admin Portal — Documentation Hub

> Comprehensive product documentation for the unified Admin Portal serving both **EasyResume** and **NeatBoard**.

---

## Implementation Status

### Completed ✅ (February 21, 2026)

| Feature         | Status | Notes                                                   |
| --------------- | ------ | ------------------------------------------------------- |
| Database Schema | ✅     | Added admin tracking fields, AuditLog, PlatformSettings |
| Admin Auth      | ✅     | `requireAdmin()` and `isAdmin()` in admin-auth.ts       |
| Admin Layout    | ✅     | Sidebar navigation, header with app switching           |
| Dashboard       | ✅     | Stats cards, recent users, referrers, scrapes           |
| User Management | ✅     | List + Detail page with search/filter/pagination        |
| Job Management  | ✅     | List with company filter                                |
| Company List    | ✅     | Company list page                                       |
| Referrals       | ✅     | List with status/company filters                        |
| Scrape          | ✅     | Scrape logs dashboard                                   |
| Domains         | ✅     | Placeholder page                                        |
| Settings        | ✅     | View-only platform settings                             |
| Admin Switch    | ✅     | Shield button in EasyResume & NeatBoard headers         |

### Remaining

| Feature          | Status | Priority                     |
| ---------------- | ------ | ---------------------------- |
| User Actions     | 🔲     | Suspend, role change, delete |
| Job Actions      | 🔲     | Deactivate/reactivate/delete |
| Audit Logging    | 🔲     | Track admin actions          |
| Settings Editing | 🔲     | Save settings                |

---

## Implemented Routes

```
/admin
├── /dashboard          ✅ Stats overview
├── /users             ✅ User list
│   └── /[userId]      ✅ User detail
├── /companies         ✅ Company list
├── /jobs              ✅ Job list
├── /referrers         ✅ (existing)
├── /referrals         ✅ Referral list
├── /scrape            ✅ Scrape logs
├── /domains           ✅ (placeholder)
└── /settings          ✅ View settings
```

---

## App Switching

Admins can switch between admin and user views via:

- **EasyResume** (Dashboard): Shield icon in header → `/admin/dashboard`
- **NeatBoard** (Board): Shield icon in header → `/admin/dashboard`
- **Admin → Board**: "Switch to Board" link in admin header

---

## Database Changes

```prisma
// User model additions
lastLoginAt    DateTime?
loginCount     Int @default(0)
suspendedAt    DateTime?
suspendedBy    String?

// New models
model AdminAuditLog { ... }
model PlatformSettings { ... }
```

---

## Key Files

| File                                        | Purpose                   |
| ------------------------------------------- | ------------------------- |
| `src/lib/admin-auth.ts`                     | Admin auth utilities      |
| `src/app/(admin)/layout.tsx`                | Admin layout with sidebar |
| `src/app/(admin)/admin/dashboard/page.tsx`  | Dashboard                 |
| `src/app/(admin)/admin/users/page.tsx`      | Users list                |
| `src/app/(admin)/admin/users/[id]/page.tsx` | User detail               |
| `src/app/(admin)/admin/jobs/page.tsx`       | Jobs list                 |
| `src/app/(admin)/admin/companies/page.tsx`  | Companies list            |
| `src/app/(admin)/admin/referrals/page.tsx`  | Referrals list            |
| `src/app/(admin)/admin/scrape/page.tsx`     | Scrape logs               |
| `src/app/(board)/layout.tsx`                | NeatBoard + Admin button  |
| `src/app/(dashboard)/layout.tsx`            | EasyResume + Admin button |

---

_Last Updated: February 21, 2026_
