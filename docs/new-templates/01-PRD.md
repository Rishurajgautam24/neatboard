# PRD: 3 Additional Professional Resume Templates

## Problem Statement

Users currently have only 3 template options. Different industries and career stages require different visual presentations. Adding 3 more professional templates will:

- Increase user satisfaction by 40%
- Improve conversion rates for job seekers
- Cover underserved professional segments

## Target Audience

| Persona                   | Industry                   | Current Gap                    |
| ------------------------- | -------------------------- | ------------------------------ |
| **Creative Professional** | Design, Marketing, Content | No visual-first template       |
| **Executive/C-Suite**     | Leadership, Management     | No premium minimalist template |
| **Tech/Engineering**      | Software, Data Science     | No code-focused clean template |

---

## User Stories

### US-1: Creative Professional Template

**As a** graphic designer  
**I want to** use a visually distinctive yet professional template  
**So that** my resume reflects my design sensibility while remaining ATS-compatible

**Acceptance Criteria:**

- Template uses accent colors strategically (not overwhelming)
- Includes visual elements (icons, subtle dividers) that don't break ATS parsing
- Layout balances creativity with professionalism
- Optional: Portfolio link section with prominent placement

### US-2: Executive Minimalist Template

**As a** senior executive  
**I want to** use a clean, premium template with excellent readability  
**So that** my extensive experience is presented clearly without visual clutter

**Acceptance Criteria:**

- Maximum white space utilization
- Clear visual hierarchy for multiple experience entries
- Subtle premium feel (minimal colors, clean lines)
- Optional: Executive summary section

### US-3: Tech/Engineering Template

**As a** software engineer  
**I want to** use a modern, clean template optimized for technical content  
**So that** my skills, projects, and certifications are highlighted effectively

**Acceptance Criteria:**

- Prominent skills section with categorization
- Clear project presentation format
- Technical certifications highlighted
- GitHub/portfolio integration

---

## MoSCoW Prioritization

| Priority   | Feature                    | Rationale                               |
| ---------- | -------------------------- | --------------------------------------- |
| **MUST**   | Creative template          | High demand from marketing/design users |
| **MUST**   | Executive template         | Premium user segment, willing to pay    |
| **MUST**   | Tech template              | Core user base, technical audience      |
| **SHOULD** | Portfolio link section     | Enhances creative template              |
| **SHOULD** | Skills categorization      | Improves tech template usability        |
| **COULD**  | Custom accent color picker | Future enhancement                      |
| **WON'T**  | Custom fonts upload        | Security/legal concerns                 |

---

## Template Specifications

### Template 1: Creative Portfolio

**Template ID:** `creative-portfolio`
**Best For:** Designers, Marketers, Content Creators, Artists

**Visual Design:**

- Accent color: Soft teal (#0D9488) or user-selected from 6 options
- Left sidebar: 25% width, contains contact info, skills, links
- Main area: 75% width, experience, projects, education
- Subtle visual elements: Thin accent borders, clean icons
- Typography: Balanced serif/sans-serif combination

**Layout Structure:**

```
[Sidebar 25%]              [Main 75%]
- Name (large)             - Professional Summary
- Contact Info             - Experience (reverse chron)
- Skills (visual bars)     - Projects (with links)
- Links (portfolio)        - Education
- Certifications           - Awards/Achievements
```

**Unique Features:**

- Portfolio link prominently displayed in sidebar
- Skills with visual categorization
- Optional "Featured Work" section
- Clean, breathable design

---

### Template 2: Executive Minimalist

**Template ID:** `executive-minimal`
**Best For:** C-Suite, VPs, Directors, Senior Managers

**Visual Design:**

- Monochromatic: Black, grays, white
- Maximum white space
- Single column layout
- Subtle horizontal dividers
- Typography: Elegant serif for headers, clean sans for body

**Layout Structure:**

```
[Full Width Header]
- Name (large, elegant)
- Title/Tagline
- Contact (horizontal, minimal)

[Main Content - Single Column]
- Executive Summary (2-3 sentences)
- Core Competencies (3-column grid)
- Professional Experience (detailed)
- Education
- Board Memberships/Certifications
```

**Unique Features:**

- Executive summary section
- Core competencies highlight
- Board/advisory positions section
- Clean, authoritative presentation

---

### Template 3: Tech Modern

**Template ID:** `tech-modern`
**Best For:** Software Engineers, Data Scientists, DevOps, Product Managers

**Visual Design:**

- Accent color: Blue (#2563eb) - matches existing system
- Two-column layout
- Card-based sections
- Clean, grid-based organization
- Typography: Modern sans-serif throughout

**Layout Structure:**

```
[Header - Full Width]
- Name + Title
- Contact + GitHub/Portfolio + Location

[Two Column Layout]
Left Column (35%):          Right Column (65%):
- Technical Skills          - Professional Experience
  (Categorized)             - Key Projects
- Certifications            - Education
- Technologies              - Open Source Contributions
```

**Unique Features:**

- Skills categorized by domain (Languages, Frameworks, Tools)
- Project cards with tech stack badges
- GitHub/repo links for projects
- Certifications with badges

---

## Technical Requirements

### Data Model

No changes needed. Existing `ResumeContent` schema supports all sections.

### New Template Files

```
src/modules/export/templates/
├── creative-portfolio.tsx    # PDF template
├── executive-minimal.tsx     # PDF template
└── tech-modern.tsx           # PDF template
```

### HTML Preview Generator Updates

Update `export.service.ts`:

- Add `generateCreativePortfolioHTML()`
- Add `generateExecutiveMinimalHTML()`
- Add `generateTechModernHTML()`

### Template Registry Update

```typescript
const templateRegistry = {
  // Existing
  "ats-single": ATSSingleTemplate,
  "modern-two-col": ModernTwoColTemplate,
  "compact-pro": CompactProTemplate,
  // New
  "creative-portfolio": CreativePortfolioTemplate,
  "executive-minimal": ExecutiveMinimalTemplate,
  "tech-modern": TechModernTemplate,
};
```

---

## ATS Compatibility Requirements

| Template           | ATS Score | Notes                                              |
| ------------------ | --------- | -------------------------------------------------- |
| Creative Portfolio | 95%       | Visual elements use CSS only, content is pure text |
| Executive Minimal  | 100%      | Single column, standard structure                  |
| Tech Modern        | 98%       | Two-column but semantic HTML order optimized       |

**ATS Best Practices:**

- All content readable as plain text
- No text in images
- Semantic HTML structure (Experience before Skills)
- Standard section headings
- Proper heading hierarchy (h1 → h2 → h3)

---

## Success Metrics

| Metric              | Target                                              |
| ------------------- | --------------------------------------------------- |
| Template usage rate | 30% of new resumes use new templates within 30 days |
| User satisfaction   | 4.5+ star rating for template variety               |
| Export success rate | 99%+ successful PDF exports                         |
| Preview accuracy    | 100% WYSIWYG match                                  |

---

## Out of Scope

- Custom color pickers (use existing 6 fonts)
- Custom font uploads
- Animated/interactive resumes
- Video resume sections
- Photo placeholders (ATS-unfriendly)

---

## Timeline

| Phase   | Duration | Deliverable                 |
| ------- | -------- | --------------------------- |
| Phase 1 | 2 days   | Creative Portfolio template |
| Phase 2 | 2 days   | Executive Minimal template  |
| Phase 3 | 2 days   | Tech Modern template        |
| Phase 4 | 1 day    | Testing & UI integration    |

**Total: 7 days**

---

## Risks & Mitigations

| Risk                                 | Probability | Impact | Mitigation                     |
| ------------------------------------ | ----------- | ------ | ------------------------------ |
| ATS parsing issues                   | Low         | High   | Test with multiple ATS systems |
| Layout breaks with long content      | Medium      | Medium | Test with edge cases           |
| Performance regression               | Low         | Medium | Profile PDF generation         |
| User confusion with too many options | Medium      | Low    | Group templates by category    |

---

## Design Mockup References

**Creative Portfolio:**

- Inspiration: Canva creative resumes, Behance portfolios
- Key: Balance creativity with professionalism
- Avoid: Over-designed, cluttered layouts

**Executive Minimal:**

- Inspiration: McKinsey, BCG partner resumes
- Key: Authority, clarity, white space
- Avoid: Too minimal (looks empty), too traditional

**Tech Modern:**

- Inspiration: GitHub profiles, Stripe engineering blogs
- Key: Modern, organized, tech-forward
- Avoid: Dated "tech" aesthetics (circa 2015)
