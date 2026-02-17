# 🔧 Google Cloud OAuth Setup Guide

## Step-by-Step: Get Your Google OAuth Credentials

### 1. Go to Google Cloud Console

1. Open [console.cloud.google.com](https://console.cloud.google.com)
2. Sign in with your Google account
3. Click the project dropdown (top-left) → **"New Project"**
4. Name it: `EasyResume` → Click **"Create"**
5. Make sure the new project is selected in the dropdown

### 2. Enable the Google OAuth API

1. Go to **APIs & Services** → **Library** (left sidebar)
2. Search for **"Google Identity"** or **"Google+ API"**
3. Click **"Google Identity Services"** → **Enable**

> [!NOTE]
> Some guides say to enable "Google+ API" — that's deprecated. "Google Identity Services" is the current one. If you can't find it, skip this step — OAuth consent screen setup (next step) enables it implicitly.

### 3. Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **"External"** → Click **"Create"**
3. Fill in:

| Field | Value |
|------|-------|
| **App name** | EasyResume |
| **User support email** | your@email.com |
| **App logo** | Optional (skip for now) |
| **App domain → Application home page** | `https://your-app.vercel.app` |
| **Authorized domains** | `vercel.app` (and your custom domain if any) |
| **Developer contact email** | your@email.com |

4. Click **"Save and Continue"**

### 4. Scopes

1. Click **"Add or Remove Scopes"**
2. Select:
   - `email` — See your primary Google Account email address
   - `profile` — See your personal info (name, profile picture)
   - `openid` — Associate you with your personal info
3. Click **"Update"** → **"Save and Continue"**

### 5. Test Users (Development Only)

While in "Testing" mode, only listed test users can log in:

1. Click **"Add Users"**
2. Add your email and any test accounts
3. Click **"Save and Continue"**

> [!WARNING]
> **For production:** You must click **"Publish App"** in the OAuth consent screen to allow any Google user to log in. While in "Testing" mode, only explicitly added test users can authenticate.

### 6. Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **"+ Create Credentials"** → **"OAuth client ID"**
3. Select **"Web application"**
4. Name: `EasyResume Web`
5. Configure redirect URIs:

| URI Type | Value |
|----------|-------|
| **Authorized JavaScript origins** | `http://localhost:3000` |
| **Authorized JavaScript origins** | `https://your-app.vercel.app` |
| **Authorized redirect URIs** | `http://localhost:3000/api/auth/callback/google` |
| **Authorized redirect URIs** | `https://your-app.vercel.app/api/auth/callback/google` |

> [!CAUTION]
> The redirect URI **must exactly match** what Better Auth expects. The format is:
> ```
> {BETTER_AUTH_URL}/api/auth/callback/google
> ```
> If this doesn't match, you'll get a `redirect_uri_mismatch` error.

6. Click **"Create"**
7. Copy the **Client ID** and **Client Secret** — you'll need these next

### 7. Your Credentials

After creation, you'll see:

```
Client ID:     123456789012-abcdefghijklmnop.apps.googleusercontent.com
Client Secret: GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxxxx
```

Store these securely. **Never commit them to git.**

---

## Add Credentials to Your Project

### Local Development

Add to `.env.local`:

```env
# Google OAuth
GOOGLE_CLIENT_ID="123456789012-abcdefghijklmnop.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxxxx"
```

### Production (Vercel)

1. Go to your Vercel project → **Settings** → **Environment Variables**
2. Add:

| Key | Value |
|-----|-------|
| `GOOGLE_CLIENT_ID` | `123456789012-abcdef...` |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-xxxxxxxx...` |

3. Click **"Save"**

---

## Updated `.env.example`

```env
# ─────────────────────────────────────
# DATABASE
# ─────────────────────────────────────
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/easyresume?schema=public"

# ─────────────────────────────────────
# BETTER AUTH
# ─────────────────────────────────────
BETTER_AUTH_SECRET="generate-a-random-secret-here-min-32-characters-long"
BETTER_AUTH_URL="http://localhost:3000"

# ─────────────────────────────────────
# GOOGLE OAUTH
# ─────────────────────────────────────
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your-google-client-secret"

# ─────────────────────────────────────
# APP
# ─────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

---

## Complete Environment Variables Reference

| Variable | Required | Example | Notes |
|---|---|---|---|
| `DATABASE_URL` | ✅ | `postgresql://...neon.tech/...` | Neon pooled connection |
| `BETTER_AUTH_SECRET` | ✅ | `kGx7...48chars...` | `openssl rand -base64 48` |
| `BETTER_AUTH_URL` | ✅ | `https://your-app.vercel.app` | Must match Google redirect URI origin |
| `GOOGLE_CLIENT_ID` | ✅ | `123...apps.googleusercontent.com` | From Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | ✅ | `GOCSPX-xxx...` | From Google Cloud Console |
| `NEXT_PUBLIC_APP_URL` | ✅ | `https://your-app.vercel.app` | Client-side auth base URL |
| `NODE_ENV` | Auto | `production` | Set automatically by Vercel |

---

## Verification Checklist

After setup, test these locally (`npm run dev`):

- [ ] Visit `http://localhost:3000/login` — Google button appears
- [ ] Click "Continue with Google" — redirects to Google consent screen
- [ ] After consent, redirected back to `/create-password` (first login) or `/dashboard` (returning)
- [ ] Check Prisma Studio (`npx prisma studio`) — new User and Account rows created
- [ ] Account shows `providerId: "google"` and `accountId: <google_sub_id>`
- [ ] Create a password on `/create-password` — second Account created with `providerId: "credential"`
- [ ] Logout and login with email + password — works
- [ ] Logout and login with Google — works
- [ ] **Existing accounts** — users who registered with email/password before this update can still login normally
