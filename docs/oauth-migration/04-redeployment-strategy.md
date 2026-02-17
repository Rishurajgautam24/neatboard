# 🚀 Redeployment Strategy

## Deployment Sequence

The OAuth migration is **backward-compatible** — existing users are unaffected. This means you can deploy safely with zero downtime.

---

## Pre-Deployment Checklist

- [ ] Google OAuth credentials created (see [02-google-cloud-setup.md](./02-google-cloud-setup.md))
- [ ] Tested locally with `npm run dev` — Google login + password creation works
- [ ] Existing email/password login still works locally
- [ ] `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` added to Vercel environment variables
- [ ] Google Cloud redirect URI includes your production URL: `https://your-app.vercel.app/api/auth/callback/google`
- [ ] Consent screen published (not in "Testing" mode) for production

---

## Deployment Steps

### Step 1: Add Env Vars to Vercel (Before Deploying Code)

1. Go to Vercel → Project → **Settings** → **Environment Variables**
2. Add:
   - `GOOGLE_CLIENT_ID` = your client ID
   - `GOOGLE_CLIENT_SECRET` = your client secret
3. Click **Save**

> [!IMPORTANT]
> Add the env vars **before** pushing the code. If the code deploys without the env vars, Better Auth will throw an error on the Google OAuth config.

### Step 2: Push Code

```bash
git add .
git commit -m "feat: google oauth + hybrid auth (no open registration)"
git push origin main
```

Vercel auto-deploys on push to `main`. Build takes ~2 minutes.

### Step 3: Verify Production

| Test | Expected Result |
|------|----------------|
| Visit `/login` | See "Continue with Google" button + email/password form |
| Click "Continue with Google" | Redirects to Google consent screen |
| Complete Google flow (first time) | Lands on `/create-password` page |
| Skip password → Dashboard | Dashboard loads with Google profile data |
| Logout → Login with Google again | Goes directly to Dashboard (skip password screen) |
| Visit `/register` | Redirects to `/login` (no open registration) |
| **Existing user**: Login with email/password | Works exactly as before ✅ |

### Step 4: Publish Google Consent Screen

If not done already:

1. Go to Google Cloud Console → OAuth consent screen
2. Click **"Publish App"**
3. Confirm the publishing dialog

This allows any Google user to authenticate (not just test users).

---

## Rollback Plan

If something goes wrong:

### Quick Rollback (< 2 minutes)

1. Go to Vercel → Deployments
2. Find the **previous deployment** (before OAuth changes)
3. Click ⋮ → **"Promote to Production"**

This instantly reverts to the previous version. Existing users are unaffected since:
- No database schema changed
- No data was modified
- The old code still reads the same User/Account/Session tables

### Env Var Cleanup (if rolling back permanently)

Remove `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from Vercel env vars. The old code ignores them anyway, but it's clean practice.

---

## Zero-Downtime Deployment: Why This Works

```
Time ──────────────────────────────────►

Old Version (email/password only)
├── Existing users login with email/password ✅
└── New users register with email/password ✅

     ▼ Deploy happens here (< 30 seconds swap)

New Version (OAuth + email/password)
├── Existing users login with email/password ✅  ← UNCHANGED
├── New users signup via Google OAuth ✅          ← NEW
└── /register removed, redirects to /login        ← CHANGED
```

**No database migration = no downtime risk.** The new code reads the same tables with the same schema. Better Auth simply adds a new provider to its routing.

---

## Handling Edge Cases

### Existing user's email matches a Google account

If an existing email/password user clicks "Continue with Google" and their Google email matches their registered email:

- Better Auth links the Google account to the existing User (same `userId`)
- User now has **two** Account entries: `credential` + `google`
- Both login methods work for this user

### User signed up with Google but hasn't set password, tries email/password login

- Login will fail with "Invalid credentials" since no `credential` Account exists
- Login page shows helper text: "Don't have a password? Sign in with Google."

### User goes to a bookmarked `/register` URL

- Gets redirected to `/login` — no broken bookmarks

---

## Post-Deploy: Google Cloud Console Updates

After your first successful production deploy, update these in Google Cloud Console:

1. **Authorized JavaScript origins:** Add your custom domain (if different from `.vercel.app`)
2. **Authorized redirect URIs:** Add `https://yourdomain.com/api/auth/callback/google`
3. **Consent screen:** Update "Application home page" to your custom domain

---

## Future: Adding GitHub OAuth

When ready, the redeployment for GitHub is identical:

1. Create GitHub OAuth App at [github.com/settings/applications/new](https://github.com/settings/applications/new)
2. Add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` to Vercel
3. Add `github` to `socialProviders` in `auth.config.ts`
4. Add "Continue with GitHub" button to login page
5. Push → Auto-deploy

No schema changes. Same zero-downtime pattern.
