# EasyResume

A job-tailored resume builder that helps you create a master resume and quickly generate multiple job-specific versions with consistent formatting and PDF export.

## Features

- **Master Resume** - Create a base resume once and reuse it for multiple job applications
- **Job Tailoring** - Clone your master resume and customize for each job posting
- **Rich Editor** - Full-featured editor with sections for Experience, Education, Skills, Projects, Certifications, and Custom sections
- **3 Professional Templates** - ATS Single Column, Modern Two-Column, and Compact Professional
- **Live Preview** - See your resume in real-time as you edit
- **PDF Export** - Generate professional A4 PDFs with consistent formatting using React PDF
- **Keyword Analysis** - Paste job descriptions to analyze keyword matches and improve your resume
- **Free Tier Ready** - Deploy on Vercel, Netlify, Railway, or any free hosting platform

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS
- **Backend**: Next.js API Routes, Better Auth
- **Database**: PostgreSQL with Prisma ORM
- **PDF Generation**: `@react-pdf/renderer` (pure JavaScript, no browser needed!)
- **State Management**: Zustand

## Why `@react-pdf/renderer`?

Previously, EasyResume used **Playwright** (headless Chromium) for PDF generation. While powerful, it required:

- ~300MB Chromium binary
- Complex Docker setup
- 3-10s cold starts
- High memory usage (500MB-1GB)

**Now using `@react-pdf/renderer`:**

- ✅ **Zero binary dependencies** - Pure JavaScript (~2MB bundle)
- ✅ **Instant PDF generation** - ~50ms vs 2000ms with Playwright
- ✅ **Free tier compatible** - Works on Vercel, Netlify, Railway, Cloudflare Workers
- ✅ **Searchable text** - Real text in PDF, not rasterized images
- ✅ **Automatic page breaks** - Smart A4 pagination

## Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)
- pnpm (recommended) or npm

## Setup

### 1. Clone and Install Dependencies

```bash
cd easyresume_temp
npm install
```

### 2. Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Update `.env.local` with your values:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/easyresume?schema=public"
BETTER_AUTH_SECRET="your-secret-key-min-32-characters"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

Generate a Better Auth secret:

```bash
openssl rand -base64 32
```

### 3. Start PostgreSQL Database

```bash
# Start the database container
docker compose up -d

# Or using docker directly
docker run -d \
  --name easyresume-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=easyresume \
  -p 5432:5432 \
  postgres:16-alpine
```

### 4. Initialize Database

```bash
# Push schema to database
npm run db:push

# Seed default templates
npm run db:seed

# Generate Prisma client
npx prisma generate
```

### 5. Start Development Server

```bash
npm run dev
```

The app will be available at http://localhost:3000

## How to Spin Up Servers

### Start Both Database and Dev Server

```bash
# Terminal 1 - Start PostgreSQL
docker compose up -d

# Terminal 2 - Start Next.js
npm run dev
```

### Or use the convenience script

```bash
# Start everything
docker compose up -d && npm run dev
```

## How to Spin Down Servers

```bash
# Stop PostgreSQL
docker compose down

# Or stop and remove the container
docker compose down -v

# Stop Next.js (if running in foreground)
# Press Ctrl+C in the terminal running npm run dev
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

**Note:** No special configuration needed for PDF generation anymore since we use `@react-pdf/renderer`.

### Other Platforms

EasyResume now works on:

- ✅ Vercel (free tier)
- ✅ Netlify (free tier)
- ✅ Railway (free tier)
- ✅ Render (free tier)
- ✅ Any Node.js hosting platform

## Project Structure

```
easyresume_temp/
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts          # Template seed data
├── src/
│   ├── actions/         # Server Actions
│   ├── app/             # Next.js App Router
│   │   ├── (auth)/      # Auth pages (login, register)
│   │   ├── (dashboard)/ # Protected dashboard pages
│   │   └── api/         # API routes
│   ├── components/      # React components
│   │   ├── dashboard/   # Dashboard components
│   │   ├── editor/      # Resume editor components
│   │   └── templates/   # Resume template components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility functions
│   ├── modules/         # Business logic
│   │   ├── auth/        # Authentication
│   │   ├── export/      # PDF export with React PDF
│   │   │   └── templates/  # React PDF templates
│   │   ├── keyword/     # Keyword analysis
│   │   ├── resume/      # Resume CRUD
│   │   └── version/     # Version management
│   ├── store/           # Zustand state management
│   └── types/           # TypeScript types
├── docker-compose.yml    # PostgreSQL setup
└── package.json
```

## Available Scripts

```bash
npm run dev          # Start development server (Turbo)
npm run build       # Build for production
npm run start       # Start production server
npm run lint        # Run ESLint
npm run type-check  # Run TypeScript check

# Database
npm run db:push    # Push schema to database
npm run db:seed    # Seed database with templates
npm run db:studio  # Open Prisma Studio
```

## API Routes

- `POST /api/auth/[...all]` - Better Auth endpoints (sign-in, sign-up, sign-out, session)
- `POST /api/export/[versionId]` - Generate PDF for a resume version (uses React PDF)
- `POST /api/keywords/analyze` - Analyze keywords between job description and resume
- `GET /api/preview` - Get HTML preview of resume

## Usage

1. **Register** - Create an account at `/register`
2. **Create Resume** - Click "New Resume" on the dashboard
3. **Edit Content** - Fill in your personal info and add sections
4. **Choose Template** - Select from 3 templates in the toolbar
5. **Preview** - See live preview on the right panel
6. **Export PDF** - Click "Export PDF" to download
7. **Create Job Versions** - Clone your master resume for specific job applications

## Migration from Playwright

If you're upgrading from an older version that used Playwright:

1. Remove Playwright: `npm uninstall playwright @playwright/test`
2. Install React PDF: `npm install @react-pdf/renderer`
3. Remove `serverExternalPackages: ['playwright']` from `next.config.ts`
4. Done! The new React PDF templates will automatically be used

## License

MIT
