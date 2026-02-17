# 05 — Database Schema

> PostgreSQL with Prisma ORM. JSONB for resume content. UUID primary keys.

---

## 1. Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Resume content storage | **Single JSONB column** | Fast cloning, simpler editor state, fewer joins |
| Primary keys | **cuid2** | Collision-safe, no sequential enumeration |
| ORM | **Prisma** | Type-safe queries, migrations, studio |
| Soft deletes | **No** (MVP) | Simplicity; add later if needed |
| Timestamps | **createdAt + updatedAt** on all tables | Audit trail |

---

## 2. Schema Definition (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  emailVerified Boolean   @default(false)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  resumes       Resume[]
  sessions      Session[]
  accounts      Account[]

  @@map("users")
}

// ─────────────────────────────────────────────
// BETTER AUTH TABLES
// ─────────────────────────────────────────────

model Session {
  id           String   @id @default(cuid())
  userId       String
  token        String   @unique
  expiresAt    DateTime
  ipAddress    String?
  userAgent    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model Account {
  id                String   @id @default(cuid())
  userId            String
  accountId         String
  providerId        String
  accessToken       String?
  refreshToken      String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope             String?
  idToken           String?
  password          String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("accounts")
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@map("verifications")
}

// ─────────────────────────────────────────────
// RESUME
// ─────────────────────────────────────────────

model Resume {
  id        String          @id @default(cuid())
  userId    String
  title     String
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt

  // Relations
  user      User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  versions  ResumeVersion[]

  @@index([userId])
  @@map("resumes")
}

// ─────────────────────────────────────────────
// RESUME VERSION
// ─────────────────────────────────────────────

model ResumeVersion {
  id             String   @id @default(cuid())
  resumeId       String
  label          String   @default("Master")
  jobTitle       String?
  companyName    String?
  jobDescription String?  @db.Text
  content        Json     @db.JsonB    // ← Single JSONB document (see schema below)
  templateId     String   @default("ats-single")
  isMaster       Boolean  @default(false)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relations
  resume         Resume   @relation(fields: [resumeId], references: [id], onDelete: Cascade)

  @@index([resumeId])
  @@map("resume_versions")
}

// ─────────────────────────────────────────────
// TEMPLATE (Seed Data)
// ─────────────────────────────────────────────

model Template {
  id           String  @id @default(cuid())
  name         String
  slug         String  @unique
  description  String?
  layoutConfig Json    @db.JsonB
  isDefault    Boolean @default(false)
  createdAt    DateTime @default(now())

  @@map("templates")
}
```

---

## 3. JSONB Content Schema

The `ResumeVersion.content` column stores this structure:

```typescript
interface ResumeContent {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    links: Array<{
      id: string;
      label: string;    // "LinkedIn", "GitHub", "Portfolio"
      url: string;
    }>;
  };
  sections: Array<{
    id: string;
    type: "experience" | "education" | "skills" | "projects" | "certifications" | "custom";
    title: string;       // Editable display title
    visible: boolean;
    items: SectionItem[];  // Type-specific items (see doc 08)
  }>;
  style: {
    fontFamily: string;     // "inter" | "roboto" | "merriweather"
    fontSize: number;       // 10 | 11 | 12
    primaryColor: string;   // "#1a1a1a"
    lineSpacing: number;    // 1.0 | 1.15 | 1.5
    sectionSpacing: number; // pixels
    margins: { top: number; bottom: number; left: number; right: number; };
  };
}
```

### Content Rules

1. Every node has a unique `id` (generated with `createId()` from `@paralleldrive/cuid2`)
2. Order defined by array position — no `orderIndex` field
3. No derived data stored — compute on read
4. Section `type` determines item shape
5. Cloning = `structuredClone(content)` + regenerate all IDs

---

## 4. Entity Relationship Diagram

```
┌──────────┐       ┌──────────────┐       ┌─────────────────┐
│   User   │──1:N──│    Resume    │──1:N──│  ResumeVersion  │
│          │       │              │       │                 │
│ id       │       │ id           │       │ id              │
│ email    │       │ userId    FK │       │ resumeId     FK │
│ name     │       │ title        │       │ label           │
│ ...      │       │ createdAt    │       │ jobTitle        │
└──────────┘       │ updatedAt    │       │ companyName     │
     │              └──────────────┘       │ jobDescription  │
     │                                     │ content   JSONB │
     │1:N                                  │ templateId      │
     │              ┌──────────────┐       │ isMaster        │
     ├──────────────│   Session    │       │ createdAt       │
     │              └──────────────┘       │ updatedAt       │
     │1:N                                  └─────────────────┘
     │              ┌──────────────┐
     └──────────────│   Account    │       ┌──────────────┐
                    └──────────────┘       │   Template   │
                                           │ (seed data)  │
                    ┌──────────────┐       │ slug (unique)│
                    │ Verification │       │ layoutConfig │
                    └──────────────┘       └──────────────┘
```

---

## 5. Indexes

| Table | Column(s) | Type | Reason |
|-------|-----------|------|--------|
| `users` | `email` | Unique | Login lookup |
| `resumes` | `userId` | Index | Dashboard query |
| `resume_versions` | `resumeId` | Index | Version list query |
| `sessions` | `token` | Unique | Session lookup |
| `templates` | `slug` | Unique | Template selection |

---

## 6. Seed Data

### Templates (3 for MVP)

```typescript
const templates = [
  {
    name: "ATS Single Column",
    slug: "ats-single",
    description: "Clean, single-column layout optimized for ATS parsing",
    isDefault: true,
    layoutConfig: {
      columns: 1,
      headerStyle: "left-aligned",
      sectionDivider: "line",
      bulletStyle: "disc",
      dateAlignment: "right",
      showIcons: false,
      accentPosition: "none"
    }
  },
  {
    name: "Modern Two-Column",
    slug: "modern-two-col",
    description: "Contemporary split layout with sidebar for skills and education",
    isDefault: false,
    layoutConfig: {
      columns: 2,
      headerStyle: "centered",
      sectionDivider: "space",
      bulletStyle: "dash",
      dateAlignment: "inline",
      showIcons: true,
      accentPosition: "sidebar"
    }
  },
  {
    name: "Compact Professional",
    slug: "compact-pro",
    description: "Space-efficient layout for experienced professionals",
    isDefault: false,
    layoutConfig: {
      columns: 1,
      headerStyle: "split",
      sectionDivider: "line",
      bulletStyle: "disc",
      dateAlignment: "right",
      showIcons: false,
      accentPosition: "header"
    }
  }
];
```

### Empty Content Template

When a master version is created, use this default content:

```typescript
const emptyContent: ResumeContent = {
  personal: {
    name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    links: []
  },
  sections: [
    {
      id: createId(),
      type: "experience",
      title: "Experience",
      visible: true,
      items: []
    },
    {
      id: createId(),
      title: "Education",
      type: "education",
      visible: true,
      items: []
    },
    {
      id: createId(),
      type: "skills",
      title: "Skills",
      visible: true,
      items: []
    }
  ],
  style: {
    fontFamily: "inter",
    fontSize: 11,
    primaryColor: "#1a1a1a",
    lineSpacing: 1.15,
    sectionSpacing: 16,
    margins: { top: 48, bottom: 48, left: 48, right: 48 }
  }
};
```

---

## 7. Migration Strategy

1. Use `npx prisma migrate dev` for local development
2. Use `npx prisma migrate deploy` for production
3. Never edit existing migrations — create new ones
4. Seed templates via `npx prisma db seed`
