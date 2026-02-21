# Developer Setup Guide

> Step-by-step instructions for setting up local development environment.

**Version:** 2.0  
**Last Updated:** February 2026

---

## Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Notes                   |
| ----------- | ------- | ----------------------- |
| Node.js     | 20.x+   | LTS recommended         |
| PostgreSQL  | 15.x    | Local or Docker         |
| Redis       | 7.x     | Optional (for sessions) |
| Git         | 2.x     | Version control         |
| pnpm        | 8.x+    | Package manager         |

---

## 1. Clone the Repository

```bash
# Clone the repository
git clone https://github.com/anomalyco/neatboard.git
cd neatboard
```

---

## 2. Install Dependencies

```bash
# Install pnpm if not already installed
npm install -g pnpm

# Install dependencies
pnpm install
```

---

## 3. Environment Setup

### 3.1 Copy Environment Variables

```bash
# Copy example environment file
cp .env.example .env.local
```

### 3.2 Configure Environment Variables

Edit `.env.local` with your configuration:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/neatboard"

# Authentication (generate these secrets)
AUTH_SECRET="your-auth-secret-here"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

# Stripe (use test keys)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Resend (use test API key)
RESEND_API_KEY="re_..."

# Internal API (generate a secure random string)
INTERNAL_API_SECRET="your-internal-api-secret"
```

### 3.3 Generate Auth Secrets

```bash
# Generate a secure random string for AUTH_SECRET
openssl rand -base64 32

# Generate another for INTERNAL_API_SECRET
openssl rand -base64 32
```

---

## 4. Database Setup

### 4.1 Option A: Local PostgreSQL

```bash
# Create the database
createdb neatboard

# Push schema to database
pnpm db:push

# (Optional) Seed with sample data
pnpm db:seed
```

### 4.2 Option B: Docker

```bash
# Start PostgreSQL container
docker-compose up -d db

# Wait for PostgreSQL to be ready
sleep 5

# Push schema
pnpm db:push
```

---

## 5. Start Development Server

```bash
# Start the development server
pnpm dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

---

## 6. Verify Setup

### 6.1 Check Database Connection

Visit [http://localhost:3000/api/health](http://localhost:3000/api/health) - should return `{"status":"ok"}`.

### 6.2 Test Authentication

1. Navigate to [http://localhost:3000/login](http://localhost:3000/login)
2. Try registering a new account
3. Verify you can log in

### 6.3 Create Admin User

To access the admin portal, you need to manually set your user role to ADMIN:

```bash
# Using Prisma Studio
pnpm db:studio
```

In Prisma Studio:

1. Find your user record
2. Change `neatboardRole` from `CANDIDATE` to `ADMIN`
3. Save

Now you can access [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard).

---

## 7. Available Scripts

| Script            | Description                    |
| ----------------- | ------------------------------ |
| `pnpm dev`        | Start development server       |
| `pnpm build`      | Build for production           |
| `pnpm start`      | Start production server        |
| `pnpm lint`       | Run ESLint                     |
| `pnpm type-check` | Run TypeScript check           |
| `pnpm db:push`    | Push schema to database        |
| `pnpm db:migrate` | Run database migrations        |
| `pnpm db:seed`    | Seed database with sample data |
| `pnpm db:studio`  | Open Prisma Studio             |

---

## 8. Common Issues

### 8.1 Database Connection Error

```
Error: P1001: Can't reach database server
```

**Solution:** Ensure PostgreSQL is running:

```bash
# Check if PostgreSQL is running
pg_isready

# Or start with Docker
docker-compose up -d db
```

### 8.2 Prisma Client Error

```
Error: Unknown runtime 'nodejs'
```

**Solution:** Regenerate Prisma client:

```bash
pnpm prisma generate
```

### 8.3 Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:** Kill the process using port 3000:

```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>
```

### 8.4 Google OAuth Not Working

**Solution:**

1. Go to Google Cloud Console
2. Create OAuth credentials
3. Add `http://localhost:3000` to authorized redirect URIs
4. Update `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` in `.env.local`

---

## 9. Development Workflow

### 9.1 Creating a Feature

```bash
# Create a new branch
git checkout -b feature/your-feature-name

# Make your changes
# ... edit code ...

# Run type check
pnpm type-check

# Run lint
pnpm lint

# Commit your changes
git add .
git commit -m "feat: add your feature"

# Push to remote
git push -u origin feature/your-feature-name
```

### 9.2 Database Changes

When making schema changes:

```bash
# Create migration
pnpm db:migrate --name your_migration_name

# Or just push (for development only)
pnpm db:push
```

---

## 10. Additional Resources

- [Technical Architecture](./03-technical/architecture.md)
- [API Documentation](./04-api/overview.md)
- [Database Schema](./05-database/schema.md)

---

## Need Help?

- Check the [Troubleshooting Guide](./08-troubleshooting/troubleshooting.md)
- Ask in the team Slack channel
- Open an issue on GitHub
