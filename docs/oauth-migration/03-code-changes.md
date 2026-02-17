# 🔄 Code Changes Reference

## Exact Changes Per File

This document describes the precise code modifications needed. No schema migrations. No new dependencies.

---

## Backward Compatibility

> [!IMPORTANT]
> **Existing accounts are fully preserved.** Users who registered via email/password before this migration can continue logging in with their existing credentials. The `emailAndPassword.enabled: true` setting stays on. Nothing about their accounts changes.

| User Type | Login Method | Status |
|---|---|---|
| Existing email/password users | Email + password | ✅ Works as before — no changes |
| New users (post-migration) via Google | Google OAuth | ✅ New flow |
| New users who then set a password | Google OR email/password | ✅ Hybrid login |
| Existing users who later link Google | Google OR email/password | ✅ Hybrid login (future enhancement) |

---

## 1. `auth.config.ts` — Add Google Provider

### Current

```ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  socialProviders: {},
});
```

### After

```diff
 export const auth = betterAuth({
   database: prismaAdapter(prisma, {
     provider: "postgresql",
   }),
   emailAndPassword: {
-    enabled: true,
+    enabled: true,    // ← KEEP enabled for existing users + password login
     autoSignIn: true,
   },
   session: {
     cookieCache: {
       enabled: true,
       maxAge: 60 * 5,
     },
   },
-  socialProviders: {},
+  socialProviders: {
+    google: {
+      clientId: process.env.GOOGLE_CLIENT_ID!,
+      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
+    },
+  },
 });
```

**That's it.** Better Auth automatically:
- Creates the `/api/auth/callback/google` route
- Handles the OAuth flow
- Creates User + Account records in your DB
- Sets the session cookie

---

## 2. `auth.client.ts` — Export Social Sign-In

### Current

```ts
"use client";
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

export const { signIn, signOut, signUp, useSession } = authClient;
```

### After

No code change needed! `signIn` already supports `signIn.social()`. You call it like:

```ts
signIn.social({ provider: "google", callbackURL: "/dashboard" });
```

The existing exports work. If you prefer explicit typing, you can optionally add:

```diff
 export const { signIn, signOut, signUp, useSession } = authClient;
+// signIn.social({ provider: "google" }) — for Google OAuth
+// signIn.email({ email, password }) — for credential login
```

---

## 3. `login/page.tsx` — Add Google Button, Keep Email/Password

### Key Changes

1. Add "Continue with Google" button at top
2. Add "or" divider
3. Remove "No account? Register" link
4. Add "Don't have a password?" helper text
5. Keep entire email/password form (for existing users + users who set passwords)

### Google Button Handler

```tsx
import { signIn } from "@/modules/auth/auth.client";

const handleGoogleLogin = async () => {
  await signIn.social({
    provider: "google",
    callbackURL: "/dashboard",  // Where to go after successful OAuth
  });
};
```

### Post-OAuth Redirect Logic

After Google OAuth, Better Auth creates the user and redirects to `callbackURL`. But we need to detect if this is a **first-time** OAuth user who needs to set a password.

**Option A: Check in Dashboard (server component)**

```tsx
// src/app/dashboard/page.tsx (server component)
// After getting session, check if user has a credential account
const accounts = await prisma.account.findMany({
  where: { userId: session.user.id },
});
const hasPassword = accounts.some(a => a.providerId === "credential");

// If no password and only Google account, redirect to create-password
if (!hasPassword) {
  redirect("/create-password");
}
```

**Option B: Check in middleware** (more elegant)

```tsx
// In auth.middleware.ts, after session check:
// If user is authenticated but has no credential account, redirect to /create-password
// (except if already on /create-password)
```

---

## 4. `auth.middleware.ts` — Add Create-Password Route

### Current

```ts
const isAuthRoute = request.nextUrl.pathname.startsWith("/login") || 
                    request.nextUrl.pathname.startsWith("/register");
```

### After

```diff
 const isAuthRoute = request.nextUrl.pathname.startsWith("/login") ||
-                    request.nextUrl.pathname.startsWith("/register");
+                    request.nextUrl.pathname.startsWith("/create-password");
+
+// Remove /register from auth routes (or keep it and redirect to /login)
```

---

## 5. NEW: `create-password/page.tsx`

### Screen Purpose

- Shown after first Google OAuth login
- Pre-fills email (read-only) and name (editable) from session
- Password + confirm password fields
- "Skip for Now" option (goes to dashboard without password)
- On submit: creates a `credential` Account via Better Auth's `signUp.email()` API

### Implementation Approach

```tsx
// This page needs the session (user is already authenticated via Google)
// It uses the session to get email and name
// On submit, it calls the Better Auth endpoint to set a password

const handleSetPassword = async (password: string) => {
  // Better Auth's signUp.email with the same email as the OAuth user
  // This creates a credential Account linked to the same User
  await fetch("/api/auth/sign-up/email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: session.user.email,    // Same email as Google
      password: password,
      name: session.user.name,
    }),
  });
  
  router.push("/dashboard");
};
```

> [!NOTE]
> Better Auth is smart about this — when `signUp.email` is called with an email that already exists (from Google OAuth), it links the credential to the existing User rather than creating a duplicate. The same `userId` gets two Account entries: one for `google` and one for `credential`.

### Skip Behavior

"Skip for Now" simply navigates to `/dashboard`. The user remains logged in via their Google session. They can always set a password later from account settings.

---

## 6. DELETE: `register/page.tsx`

The `/register` page is removed. New signups happen exclusively through Google OAuth.

**Alternative:** Instead of deleting, you can redirect `/register` to `/login`:

```tsx
// src/app/(auth)/register/page.tsx
import { redirect } from "next/navigation";
export default function RegisterPage() {
  redirect("/login");
}
```

This preserves any old links/bookmarks without breaking.

---

## Summary: Lines of Code Changed

| File | Lines Changed | Type |
|------|--------------|------|
| `auth.config.ts` | +5 | Config |
| `login/page.tsx` | +25 (Google button + divider) | UI |
| `auth.middleware.ts` | +2 | Config |
| `create-password/page.tsx` | ~80 (new file) | UI |
| `register/page.tsx` | Replace with redirect | Cleanup |
| **Total** | ~112 lines | Minimal |

**No schema changes. No new dependencies. No database migration.**
