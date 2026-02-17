# 🔐 OAuth Migration: Google Sign-In + Hybrid Auth

## Overview

Migrate EasyResume from open email/password registration to a **controlled OAuth-first** authentication system:

- **Google OAuth** for fast, verified signup (primary entry point)
- **Password creation** after OAuth (for flexibility)
- **Hybrid login** (Google OR email/password)
- **Own PostgreSQL DB** as the source of truth
- **No Firebase** — Better Auth handles everything natively (no extra dependency!)
- **No schema migration** — existing `Account` model is already designed for OAuth
 
---

## Why NOT Firebase?

Your current `better-auth` setup already has **built-in Google OAuth support**. Adding Firebase would mean:

| | Better Auth (Current) | Firebase Auth |
|---|---|---|
| Google OAuth | ✅ Built-in `socialProviders.google` | ✅ Built-in |
| Your own DB | ✅ Prisma + PostgreSQL | ❌ Firebase is source of truth |
| Session management | ✅ Cookie-based, works with SSR | ⚠️ Client-side tokens, SSR complex |
| Extra dependency | ❌ None needed | ✅ `firebase`, `firebase-admin` |
| Cost | $0 (your DB) | $0 (free tier) but vendor lock-in |
| Migration effort | 10 min (add 3 env vars + 2 lines of config) | 2-3 days (replace entire auth layer) |

> [!IMPORTANT]
> **Better Auth already does exactly what you described.** The `Account` model in your Prisma schema has `providerId`, `accountId`, `accessToken`, `refreshToken` fields — designed for multi-provider OAuth out of the box. **Zero migration.**

---

## Architecture

### Current Flow

```
Register Page → fetch('/api/auth/sign-up/email') → User + Account created → Dashboard
Login Page    → fetch('/api/auth/sign-in/email') → Session cookie → Dashboard
```

### New Flow

```mermaid
graph TD
    A[Landing Page] --> B[Login Page]
    B --> C{Choose Method}
    C -->|Google OAuth| D[Google Consent Screen]
    C -->|Email + Password| E[Email/Password Login]
    
    D --> F{User Exists?}
    F -->|Yes, has password| G[Dashboard]
    F -->|Yes, no password| H[Create Password Screen]
    F -->|No, new user| I[Auto-Create User from Google Profile]
    I --> H
    H --> G
    
    E --> G
    
    style D fill:#4285f4,color:#fff
    style H fill:#f59e0b,color:#fff
    style G fill:#10b981,color:#fff
```

### Key Decisions

1. **No `/register` page** — signup happens ONLY through Google OAuth
2. **Google provides**: email (verified), name, profile picture
3. **Password is optional** — created on a new `/create-password` page after first OAuth login
4. **Returning Google users** with a password can login via email/password OR Google
5. **Your DB is the source of truth** — Better Auth stores everything in PostgreSQL via Prisma

---

## What Changes

### Files to Modify

| File | Change | Effort |
|------|--------|--------|
| [auth.config.ts](file:///Users/rishu/Desktop/demo/easyresume_temp/src/modules/auth/auth.config.ts) | Add `socialProviders.google` with credentials | 5 min |
| [auth.client.ts](file:///Users/rishu/Desktop/demo/easyresume_temp/src/modules/auth/auth.client.ts) | Export `signIn.social` method | 2 min |
| [login/page.tsx](file:///Users/rishu/Desktop/demo/easyresume_temp/src/app/(auth)/login/page.tsx) | Add "Continue with Google" button, remove register link | 15 min |
| [auth.middleware.ts](file:///Users/rishu/Desktop/demo/easyresume_temp/src/modules/auth/auth.middleware.ts) | Add `/create-password` to auth routes | 2 min |

### Files to Create

| File | Purpose | Effort |
|------|---------|--------|
| `src/app/(auth)/create-password/page.tsx` | Password creation screen for OAuth users | 30 min |

### Files to Delete

| File | Reason |
|------|--------|
| `src/app/(auth)/register/page.tsx` | No more open registration — signup is OAuth-only |

### Files Unchanged

| File | Why |
|------|-----|
| `prisma/schema.prisma` | `Account` model already supports OAuth providers |
| `src/lib/db.ts` | No database changes |
| Auth API routes | Better Auth handles `/api/auth/callback/google` automatically |

---

## New Environment Variables

| Variable | Value | Where to Get |
|---|---|---|
| `GOOGLE_CLIENT_ID` | `123456789.apps.googleusercontent.com` | Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-xxxxxxxxxxxx` | Google Cloud Console |

These are the ONLY new variables. Everything else stays the same.

---

## Data Flow: What Gets Stored Where

### After Google OAuth Sign-In

```
Google Profile:
  email: "rishu@gmail.com"
  name: "Rishu Raj Gautam"
  picture: "https://lh3.googleusercontent.com/..."
  sub: "110248519876543210"  (Google user ID)

  ↓ Better Auth auto-creates:

┌─────────────────────────────────────────────────┐
│ User (your DB — source of truth)                │
│                                                 │
│  id: "clx7abc123"                               │
│  email: "rishu@gmail.com"     ← from Google     │
│  name: "Rishu Raj Gautam"     ← from Google     │
│  image: "https://lh3..."      ← from Google     │
│  emailVerified: true          ← Google verified! │
│  createdAt: 2026-02-17                          │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│ Account (linked identity)                       │
│                                                 │
│  id: "clx7def456"                               │
│  userId: "clx7abc123"        ← links to User    │
│  providerId: "google"        ← OAuth provider   │
│  accountId: "110248519..."   ← Google sub ID     │
│  accessToken: "ya29.a0..."   ← Google token      │
│  refreshToken: null          ← depends on scope  │
│  password: null              ← no password yet!  │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│ Session (active login)                          │
│                                                 │
│  id: "clx7ghi789"                               │
│  userId: "clx7abc123"                           │
│  token: "tok_xxxxxxxx"      ← cookie value      │
│  expiresAt: 2026-02-24                          │
└─────────────────────────────────────────────────┘
```

### After Password Creation

```
┌─────────────────────────────────────────────────┐
│ Account (updated — TWO accounts for same user)  │
│                                                 │
│ Account #1 (Google):                            │
│  providerId: "google"                           │
│  accountId: "110248519..."                      │
│  password: null                                 │
│                                                 │
│ Account #2 (Credential — NEW):                  │
│  providerId: "credential"                       │
│  accountId: "rishu@gmail.com"                   │
│  password: "$2b$10$hash..."   ← bcrypt hashed   │
└─────────────────────────────────────────────────┘

Now user can login via Google OR email/password.
```

---

## UI Screens

### Login Page (Updated)

```
┌──────────────────────────────────────┐
│           EASYRESUME                 │
│                                      │
│            SIGN IN                   │
│         ───────────                  │
│                                      │
│  ┌──────────────────────────────┐    │
│  │  🔵 Continue with Google     │    │
│  └──────────────────────────────┘    │
│                                      │
│  ──────── or sign in with ────────   │
│                                      │
│  EMAIL                               │
│  ┌──────────────────────────────┐    │
│  │ you@example.com              │    │
│  └──────────────────────────────┘    │
│                                      │
│  PASSWORD                            │
│  ┌──────────────────────────────┐    │
│  │ ••••••••                     │    │
│  └──────────────────────────────┘    │
│                                      │
│  ┌──────────────────────────────┐    │
│  │       SIGN IN →              │    │
│  └──────────────────────────────┘    │
│                                      │
│  Don't have a password?              │
│  Sign in with Google above.          │
│                                      │
│            EASYRESUME                │
└──────────────────────────────────────┘
```

**Key changes from current login page:**
- "Continue with Google" button added at the top (primary CTA)
- "or sign in with" divider separating OAuth from email/password
- Register link removed — replaced with "Sign in with Google" guidance
- Email/password form stays for users who set passwords

### Create Password Page (NEW)

```
┌──────────────────────────────────────┐
│           EASYRESUME                 │
│                                      │
│      SET YOUR PASSWORD               │
│         ───────────                  │
│                                      │
│  Welcome, Rishu! You signed in       │
│  with Google. Create a password      │
│  for email login flexibility.        │
│                                      │
│  EMAIL (from Google — read-only)     │
│  ┌──────────────────────────────┐    │
│  │ rishu@gmail.com         🔒   │    │
│  └──────────────────────────────┘    │
│                                      │
│  NAME                                │
│  ┌──────────────────────────────┐    │
│  │ Rishu Raj Gautam             │    │  ← Pre-filled from Google
│  └──────────────────────────────┘    │
│                                      │
│  NEW PASSWORD                        │
│  ┌──────────────────────────────┐    │
│  │ ••••••••                     │    │
│  └──────────────────────────────┘    │
│                                      │
│  CONFIRM PASSWORD                    │
│  ┌──────────────────────────────┐    │
│  │ ••••••••                     │    │
│  └──────────────────────────────┘    │
│                                      │
│  ┌──────────────────────────────┐    │
│  │    SAVE PASSWORD →           │    │
│  └──────────────────────────────┘    │
│                                      │
│  ┌──────────────────────────────┐    │
│  │    SKIP FOR NOW              │    │  ← Goes straight to dashboard
│  └──────────────────────────────┘    │
│                                      │
│            EASYRESUME                │
└──────────────────────────────────────┘
```

**Screen behavior:**
- Shows after **first** Google OAuth login (user has no credential account yet)
- Email field is **read-only** (populated from Google profile)
- Name field is **pre-filled** but editable (user can correct spelling)
- Password is optional — "Skip for Now" goes to dashboard
- After saving, a `credential` Account is created alongside the `google` Account
- On subsequent logins, user skips this screen entirely

---

## Auth Flow Matrix

| Scenario | What Happens |
|----------|-------------|
| **New user clicks "Continue with Google"** | Google OAuth → User + Google Account created → `/create-password` page → Dashboard |
| **Returning user clicks "Continue with Google"** (has password) | Google OAuth → Session created → Dashboard (skip password screen) |
| **Returning user clicks "Continue with Google"** (no password) | Google OAuth → Session created → `/create-password` page → Dashboard |
| **User logs in with email/password** | Standard credential login → Dashboard |
| **User tries email/password but never set password** | Error: "No password set. Please sign in with Google." |
| **Someone tries to access `/register`** | 404 or redirect to `/login` |

---

## Future: GitHub OAuth

When ready to add GitHub, the change is identical — add 2 env vars and 2 lines of config:

```ts
socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  },
  github: {  // ← Add this
    clientId: process.env.GITHUB_CLIENT_ID!,
    clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  },
},
```

And add a "Continue with GitHub" button on the login page. No schema changes, no migration.
