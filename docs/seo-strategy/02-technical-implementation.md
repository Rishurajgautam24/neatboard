# 02. Technical SEO Implementation Guide

> **Goal**: Ensure search engines can crawl, index, and understand EasyResume perfectly.

---

## 1. Metadata Configuration (Next.js App Router)

### 1.1 `layout.tsx` (Global)
```typescript
export const metadata: Metadata = {
  metadataBase: new URL('https://easyresume.com'),
  title: {
    default: 'EasyResume - Free Resume Builder',
    template: '%s | EasyResume',
  },
  description: 'Create a professional, ATS-friendly resume in minutes. Free PDF download. No hidden fees.',
  openGraph: {
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
  },
  verification: {
    google: 'your-google-verification-code',
  },
}
```

### 1.2 `page.tsx` (Per Page)
```typescript
export const metadata: Metadata = {
  title: 'Free Resume Templates for Software Engineers',
  description: 'Download 10+ free resume templates optimized for software engineering roles.',
  alternates: {
    canonical: '/templates/software-engineer',
  },
}
```

---

## 2. Structured Data (JSON-LD)

Use schema.org to win Rich Snippets (Star Ratings, FAQs, Product Price).

### 2.1 WebApplication (Global)
Tell Google this is a software tool, not just a blog.

```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "EasyResume",
  "url": "https://easyresume.com",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0.00",
    "priceCurrency": "USD"
  }
}
```

### 2.2 FAQPage (Home / Help)
Win the "People Also Ask" box.

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "Is EasyResume really free?",
    "acceptedAnswer": {
      "@type": "Answer",
      "text": "Yes, EasyResume is 100% free to build and download your resume as a PDF."
    }
  }]
}
```

---

## 3. Sitemap & Robots

### 3.1 `sitemap.ts` (Dynamic)
Generate XML sitemap automatically for all dynamic routes.

```typescript
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const templates = await getTemplates()
  const templateUrls = templates.map((t) => ({
    url: `https://easyresume.com/templates/${t.slug}`,
    lastModified: new Date(),
  }))

  return [
    { url: 'https://easyresume.com', lastModified: new Date() },
    ...templateUrls,
  ]
}
```

### 3.2 `robots.ts`
Allow all crawlers but disallow active user sessions (e.g., `/editor/*`).

```typescript
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/editor/', '/api/', '/auth/'],
    },
    sitemap: 'https://easyresume.com/sitemap.xml',
  }
}
```

---

## 4. Core Web Vitals Checklist

1.  **LCP (Largest Contentful Paint)**:
    - Preload the Hero Image (`<link rel="preload">` or Next.js `<Image priority />`).
    - Use System Fonts initially (`swap`) to prevent FOIT.
2.  **CLS (Cumulative Layout Shift)**:
    - Set explicit `width` and `height` on all images/icons.
    - Reserve space for ads or banners (if any).
3.  **INP (Interaction to Next Paint)**:
    - Defer heavy JS (chat widgets, analytics) until after hydration.
