# SEO Strategy

> Comprehensive SEO strategy and implementation plan for EasyResume

---

## 1. Executive Summary

**Goal**: Dominate search results for "Free Resume Builder" and capture long-tail traffic for specific job titles.

**Primary Keywords**:

- free resume builder
- resume maker
- cv builder
- create resume

**Strategy Focus**:

- Content-driven SEO
- Technical optimization
- Programmatic pages for job-specific templates

---

## 2. Keyword Strategy

### 2.1 Primary Keywords (Head Terms)

_Volume: High | Difficulty: High | Intent: Create_

| Keyword                 | Est. Volume | Intent        | Priority      |
| :---------------------- | :---------- | :------------ | :------------ |
| **free resume builder** | 300K+       | Transactional | P0 (Critical) |
| **resume maker**        | 200K+       | Transactional | P0 (Critical) |
| **cv builder**          | 150K+       | Transactional | P1            |
| **create resume**       | 100K+       | Transactional | P1            |
| **resume templates**    | 500K+       | Navigational  | P1            |

### 2.2 Secondary Keywords (Intent-Based)

_Volume: Medium | Difficulty: Medium | Intent: Specific Feature_

| Keyword                         | Est. Volume | Intent                      | Priority   |
| :------------------------------ | :---------- | :-------------------------- | :--------- |
| **ats friendly resume**         | 40K         | Informational/Transactional | P0 (Niche) |
| **scannable resume templates**  | 10K         | Informational               | P1         |
| **resume pdf download**         | 20K         | Transactional               | P1         |
| **resume for college students** | 30K         | Informational               | P2         |
| **resume builder no signup**    | 5K          | Transactional               | P0 (Gap)   |

### 2.3 Long-Tail Keywords (Job Specific)

_Volume: Low | Difficulty: Low | Intent: Highly Specific_

- "software engineer resume template"
- "graphic designer resume examples"
- "nurse resume breakdown"
- "teacher resume skills list"
- "marketing manager cv format"

**Strategy**: Programmatic SEO using dynamic routes (`/templates/[job_title]`)

---

## 3. Competitive Analysis

### 3.1 Competitor Strengths

| Competitor     | Strength       | Weakness          | Our Opportunity  |
| -------------- | -------------- | ----------------- | ---------------- |
| **Kickresume** | Templates      | Paywall for PDF   | Free PDF export  |
| **Resume.io**  | UI/UX          | Limited free tier | No limits        |
| **Zety**       | Content tips   | Aggressive upsell | Clean experience |
| **Canva**      | Design freedom | Not ATS-friendly  | ATS optimization |

### 3.2 Competitive Advantages

1. **Truly Free** - No paywall for PDF downloads
2. **Keyword Matching** - Built-in JD analysis
3. **Tailoring Focus** - Master/version workflow
4. **ATS-First** - Templates designed for parsing

---

## 4. URL Structure

### 4.1 Site Hierarchy

```
easyresume.com/
├──                          # Landing page
├── templates/               # Template gallery
├── templates/ats-friendly   # ATS template page
├── templates/modern         # Modern template page
├── templates/compact        # Compact template page
├── templates/software-engineer     # Programmatic
├── templates/product-manager       # Programmatic
├── templates/marketing-manager     # Programmatic
├── blog/                   # Blog (future)
├── how-to-write-resume     # Programmatic
└── api/                    # (Noindex)
```

### 4.2 URL Guidelines

- Use kebab-case (lowercase, hyphens)
- Keep URLs short and descriptive
- Include target keyword when natural
- No query parameters for main content
- No trailing slashes

---

## 5. On-Page Optimization

### 5.1 Title Tags

| Page      | Title Template                                 | Example                                         |
| --------- | ---------------------------------------------- | ----------------------------------------------- |
| Home      | Free Resume Builder \| EasyResume              | Free Resume Builder \| EasyResume               |
| Templates | [Template Name] Resume Templates \| EasyResume | Modern Resume Templates \| EasyResume           |
| Job Pages | [Job Title] Resume Template \| EasyResume      | Software Engineer Resume Template \| EasyResume |

### 5.2 Meta Descriptions

| Page      | Description                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| Home      | Create professional resumes for free. Easy-to-use resume builder with ATS-friendly templates. Export to PDF instantly. |
| Templates | Choose from 3+ professional resume templates. All templates are ATS-friendly and free to download.                     |
| Job Pages | Download a free [Job Title] resume template. Customizable [Job Title] resume examples and tips.                        |

### 5.3 Heading Structure

```
H1: [Page Title]
├── H2: Main sections
│   ├── H3: Subsection
│   └── H3: Subsection
├── H2: Another section
│   └── H3: Details
└── H2: CTA section
```

### 5.4 Content Guidelines

- Write for users first, search engines second
- Minimum 300 words per page
- Include target keywords in first 100 words
- Use semantic HTML
- Add internal links naturally

---

## 6. Technical SEO

### 6.1 Technical Checklist

- [ ] SSL certificate (automatic with Vercel)
- [ ] Mobile-responsive design
- [ ] Fast loading (< 3 seconds)
- [ ] Clean URL structure
- [ ] XML sitemap
- [ ] Robots.txt
- [ ] Canonical URLs
- [ ] Structured data (JSON-LD)

### 6.2 JSON-LD Structured Data

**Organization Schema:**

```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "EasyResume",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "description": "Free resume builder for job seekers"
}
```

**Product/Service Pages:**

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "[Template Name] Resume Template",
  "description": "Professional [template type] resume template",
  "brand": {
    "@type": "Brand",
    "name": "EasyResume"
  }
}
```

### 6.3 Sitemap

Auto-generate with `next-sitemap`:

```javascript
// next-sitemap.config.js
module.exports = {
  siteUrl: "https://easyresume.com",
  generateRobotsTxt: true,
  generateIndexSitemap: true,
};
```

### 6.4 Robots.txt

```
User-agent: *
Allow: /
Disallow: /api/
Disallow: /dashboard/
Sitemap: https://easyresume.com/sitemap.xml
```

---

## 7. Content Strategy

### 7.1 Content Pillars

1. **Resume Builder** - Core product pages
2. **Templates** - Template showcase and SEO pages
3. **How-To Guides** - Resume writing tips
4. **Job-Specific** - Programmatic template pages

### 7.2 Blog Content Ideas

- "How to Write a Resume in 2024"
- "ATS Resume Tips"
- "Resume vs CV: What's the Difference?"
- "Top 10 Resume Mistakes"
- "Resume Keywords: What to Include"

### 7.3 Programmatic SEO

For job-specific pages, generate automatically:

```
/templates/software-engineer
/templates/product-manager
/templates/data-scientist
/templates/marketing-manager
/templates/nurse
/templates/teacher
...
```

Each page includes:

- Job-specific template
- Example resume
- Tips for that role
- Related keywords

---

## 8. Link Building

### 8.1 Internal Linking

- Link templates to home
- Link job pages to templates
- Link blog posts to relevant pages
- Use descriptive anchor text

### 8.2 External Linking

- Link to authoritative sources (LinkedIn, Indeed)
- Avoid excessive outbound links
- Use `rel="noopener"` for external

### 8.3 Backlink Strategy

- Submit to directories (startup, tools)
- Guest post on career blogs
- Create shareable tools
- Social media presence

---

## 9. Local SEO (Future)

### 9.1 Google Business Profile

When expanding:

- Create Google Business Profile
- Add location if applicable
- Collect reviews

### 9.2 Local Keywords

- "resume builder [city]"
- "free resume help [city]"

---

## 10. Analytics & Monitoring

### 10.1 Key Metrics

| Metric           | Tool             | Target             |
| ---------------- | ---------------- | ------------------ |
| Organic traffic  | Google Analytics | +20% MoM           |
| Keyword rankings | Ahrefs/Moz       | Top 10 for primary |
| CTR              | Search Console   | > 3%               |
| Bounce rate      | Analytics        | < 50%              |

### 10.2 Tools

- **Google Analytics 4** - Traffic analysis
- **Google Search Console** - Performance monitoring
- **Ahrefs** - Keyword tracking, backlinks
- **Screaming Frog** - Technical audits

---

## 11. Implementation Roadmap

### Phase 1: Foundation (Week 1-2)

- [ ] Technical audit
- [ ] Fix critical SEO issues
- [ ] Optimize title tags and meta descriptions
- [ ] Generate sitemap
- [ ] Add structured data

### Phase 2: Content (Week 3-4)

- [ ] Create template pages
- [ ] Optimize home page content
- [ ] Add job-specific pages
- [ ] Internal linking structure

### Phase 3: Growth (Week 5-8)

- [ ] Launch blog section
- [ ] Start link building
- [ ] Social sharing
- [ ] Monitor and iterate

---

## 12. Quick Wins

| Action                 | Impact | Effort |
| ---------------------- | ------ | ------ |
| Optimize meta tags     | High   | Low    |
| Add structured data    | Medium | Low    |
| Fix page speed         | High   | Medium |
| Add alt text to images | Medium | Low    |
| Internal linking       | High   | Medium |
| Create more content    | High   | High   |

---

## 13. SEO Checklist

### Before Launch

- [ ] All pages have unique title tags
- [ ] All pages have meta descriptions
- [ ] H1 tags are present and descriptive
- [ ] Images have alt text
- [ ] Mobile responsive
- [ ] Page speed < 3 seconds
- [ ] Sitemap submitted to Search Console
- [ ] Robots.txt configured
- [ ] Canonical URLs set

### Ongoing

- [ ] Monitor keyword rankings
- [ ] Track organic traffic
- [ ] Add new content regularly
- [ ] Build quality backlinks
- [ ] Fix broken links
- [ ] Update outdated content

---

## 14. Success Metrics

| Metric               | Current | 3 Months | 6 Months |
| -------------------- | ------- | -------- | -------- |
| Organic sessions     | 0       | 1,000    | 5,000    |
| Primary keyword rank | N/A     | Top 20   | Top 10   |
| Backlinks            | 0       | 50       | 200      |
| Indexed pages        | 10      | 50       | 200      |

---

_Last Updated: February 2026_
