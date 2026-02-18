# PLAN-seo-strategy.md

> **Goal**: Rank EasyResume as the #1 "Free Resume Builder" on Google.
> **Target Audience**: Job seekers, students, career switchers.

---

## 1. Executive Summary

To compete with giants like Canva, Zety, and Resume.io, we cannot just "add keywords". We need a **Holistic SEO Strategy** combining:

1.  **Technical Excellence**: Perfect Core Web Vitals, semantic HTML, and structured data (JSON-LD).
2.  **Programmatic SEO**: Generating thousands of landing pages for specific job titles (e.g., "Software Engineer Resume", "Nurse Resume").
3.  **High-Quality Content**: A "Career Guide" blog to answer user questions ("How to write a CV?").

---

## 2. Phase 1: Technical Foundation (The "Basics")

*Before we create content, the engine must be perfect.*

### 2.1 Metadata Strategy
*   **Title Tags**: Format `[Keyword] | [Brand Name]`.
    *   *Home*: "Free Resume Builder - Create a Professional Resume in Minutes | EasyResume"
*   **Meta Descriptions**: Under 160 chars, include CTA.
    *   *Home*: "Build a job-winning resume for free. No credit card required. Choose from 20+ ATS-friendly templates and download PDF instantly."
*   **Open Graph (OG)**: Custom images for social sharing.

### 2.2 Structured Data (Schema.org)
*   **`WebApplication`**: Tell Google this is software.
*   **`Product`**: Define the "Free" price point explicitly (Price: 0.00).
*   **`BreadcrumbList`**: For navigation hierarchy.
*   **`FAQPage`**: For the "Frequently Asked Questions" section on Home.

### 2.3 Performance (Core Web Vitals)
*   **LCP (Largest Contentful Paint)**: < 2.5s.
*   **CLS (Cumulative Layout Shift)**: 0.
*   **SSR**: Ensure all public pages are Server-Side Rendered (Next.js default) for crawler readability.

---

## 3. Phase 2: User Intent & Keywords

### 3.1 Primary Keywords (High Volume, High Difficulty)
*   "resume builder"
*   "free resume builder"
*   "cv maker"
*   "create resume pdf"

### 3.2 Secondary Keywords (Medium Volume, Specific Intent)
*   "ats friendly resume templates"
*   "resume formats for freshers"
*   "download resume pdf free"

### 3.3 Long-Tail Keywords (Low Volume, High Conversion)
*   "best resume builder for software engineers"
*   "free resume builder without login"
*   "student resume template docx"

---

## 4. Phase 3: Content Engine

### 4.1 Programmatic SEO (The "Secret Weapon")
Instead of writing one page, we build templates to generate thousands:
*   `/resume-templates/[job-title]`
    *   Example: `/resume-templates/marketing-manager`
    *   Example: `/resume-templates/data-analyst`
*   **Dynamic Content**:
    *   H1: "Best [Job Title] Resume Templates for 2026"
    *   Intro: "Looking for a [Job Title] job? Use our..."
    *   Skills Section: Pre-filled with [Job Title] skills.

### 4.2 The "Career Center" (Blog)
*   **Topic Clusters**:
    *   *Resume Writing Tips*
    *   *Cover Letter Guides*
    *   *Interview Prep*
*   **Internal Linking**: Every blog post links back to the "Create Resume" tool.

---

## 5. Phase 4: Authority & Backlinks

*   **Tools**: Create free standalone tools like "Resume Score Checker" or "Bullet Point Generator" to attract links.
*   **Outreach**: Contact university career centers (.edu links are gold) to feature EasyResume as a free resource for students.

---

## 6. Implementation Roadmap

### Week 1: Technical Setup
- [ ] Implement `Metadata` API in Next.js `layout.tsx` and `page.tsx`.
- [ ] Add `sitemap.ts` and `robots.ts` generation.
- [ ] Add JSON-LD Schema components.

### Week 2: Landing Page Optimization
- [ ] Rewrite H1/H2 tags for keywords.
- [ ] Add "Features" section with semantic markup.
- [ ] Add FAQ schema.

### Week 3: Content Architecture
- [ ] Set up `/blog` route (using MDX or CMS).
- [ ] Design the "Job Title" dynamic page template.
