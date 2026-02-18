# Technical Specifications: 3 New Resume Templates

## Overview

This document specifies the technical implementation for 3 new professional resume templates, ensuring they integrate seamlessly with the existing system.

---

## 1. System Architecture

### Template System Flow

```
User Selection
    ↓
Template ID Stored (DB)
    ↓
Preview Generation (HTML + CSS)
    ↓
Export Generation (React-PDF)
    ↓
PDF Download
```

### Integration Points

| Component                | Change Required                 |
| ------------------------ | ------------------------------- |
| `template-styles.ts`     | Add template-specific constants |
| `export.service.ts`      | Add 3 HTML generators           |
| `export/templates/*.tsx` | Add 3 PDF templates             |
| `Toolbar.tsx`            | Add to template dropdown        |
| Template Registry        | Map IDs to components           |

---

## 2. Template Specifications

### Template 1: Creative Portfolio (`creative-portfolio`)

#### Layout Config

```typescript
const CREATIVE_LAYOUT = {
  type: "two-column-sidebar-left",
  sidebarWidth: 25, // percentage
  mainWidth: 75, // percentage
  accentColor: "#0D9488", // Teal
};
```

#### Size Specifications (in points)

```typescript
const CREATIVE_SIZES = {
  name: 26,
  title: 12,
  sectionTitle: 13,
  body: 10,
  contact: 9,
  bullet: 9,
  small: 8,
  lineHeight: 1.4,
};
```

#### Spacing (in points)

```typescript
const CREATIVE_SPACING = {
  sidebarPadding: 15,
  mainPadding: 15,
  sectionMarginTop: 12,
  sectionMarginBottom: 8,
  itemMarginBottom: 10,
  bulletPaddingLeft: 12,
};
```

#### Unique Sections

- Portfolio link (sidebar, prominent)
- Skills with categories (sidebar)
- Featured work/projects (main area)

---

### Template 2: Executive Minimal (`executive-minimal`)

#### Layout Config

```typescript
const EXECUTIVE_LAYOUT = {
  type: "single-column",
  maxWidth: "auto",
  accentColor: "#1a1a1a", // Near-black
};
```

#### Size Specifications (in points)

```typescript
const EXECUTIVE_SIZES = {
  name: 28,
  title: 11,
  sectionTitle: 14,
  body: 11,
  contact: 10,
  bullet: 10,
  small: 9,
  lineHeight: 1.35,
};
```

#### Spacing (in points)

```typescript
const EXECUTIVE_SPACING = {
  headerPadding: 20,
  sectionMarginTop: 16,
  sectionMarginBottom: 12,
  itemMarginBottom: 14,
  bulletPaddingLeft: 15,
  paragraphSpacing: 8,
};
```

#### Unique Sections

- Executive summary (top, full-width)
- Core competencies (3-column grid)
- Board positions (if applicable)

---

### Template 3: Tech Modern (`tech-modern`)

#### Layout Config

```typescript
const TECH_LAYOUT = {
  type: "two-column-sidebar-left",
  sidebarWidth: 32,
  mainWidth: 68,
  accentColor: "#2563eb", // Blue
};
```

#### Size Specifications (in points)

```typescript
const TECH_SIZES = {
  name: 22,
  title: 11,
  sectionTitle: 12,
  body: 10,
  contact: 9,
  bullet: 9,
  small: 8,
  lineHeight: 1.3,
};
```

#### Spacing (in points)

```typescript
const TECH_SPACING = {
  sidebarPadding: 12,
  mainPadding: 15,
  sectionMarginTop: 10,
  sectionMarginBottom: 6,
  itemMarginBottom: 8,
  bulletPaddingLeft: 10,
  skillGap: 4,
};
```

#### Unique Sections

- Technical skills (categorized in sidebar)
- Project cards (main area)
- Certifications with visual badges
- Open source contributions

---

## 3. Data Structure

### No Schema Changes Required

Existing `ResumeContent` supports all sections:

```typescript
interface ResumeContent {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string; // Used for Executive Summary
    links: Array<{
      // Portfolio, GitHub links
      id: string;
      label: string;
      url: string;
    }>;
  };
  sections: Array<{
    id: string;
    type:
      | "experience"
      | "education"
      | "skills"
      | "projects"
      | "certifications"
      | "custom";
    title: string;
    visible: boolean;
    items: SectionItem[];
  }>;
  style: {
    font: FontOption;
    sizePreset: SizePreset;
  };
}
```

### Section Type Usage by Template

| Section Type   | Creative   | Executive         | Tech      |
| -------------- | ---------- | ----------------- | --------- |
| experience     | ✓ Main     | ✓ Main            | ✓ Main    |
| education      | ✓ Main     | ✓ Main            | ✓ Main    |
| skills         | ✓ Sidebar  | ✓ Grid            | ✓ Sidebar |
| projects       | ✓ Featured | ✗                 | ✓ Cards   |
| certifications | ✓ Sidebar  | ✓ Main            | ✓ Sidebar |
| custom         | ✓ Optional | ✓ Board positions | ✓ OSS     |

---

## 4. Implementation Checklist

### Phase 1: Creative Portfolio

#### PDF Template (`creative-portfolio.tsx`)

- [ ] Create React-PDF component
- [ ] Implement two-column layout (25/75 split)
- [ ] Add sidebar with: name, contact, skills, links, certs
- [ ] Add main area with: summary, experience, projects, education
- [ ] Style with teal accent color
- [ ] Test with compact/standard/comfortable presets

#### HTML Preview (`generateCreativePortfolioHTML`)

- [ ] Implement same layout in HTML/CSS
- [ ] Use CSS Grid/Flexbox for sidebar layout
- [ ] Match PDF styling exactly
- [ ] Ensure semantic HTML for ATS

### Phase 2: Executive Minimal

#### PDF Template (`executive-minimal.tsx`)

- [ ] Create single-column layout
- [ ] Add executive summary section
- [ ] Implement core competencies grid
- [ ] Style with monochromatic palette
- [ ] Add board positions section (using custom section)

#### HTML Preview (`generateExecutiveMinimalHTML`)

- [ ] Implement single-column in HTML
- [ ] Match PDF spacing and typography
- [ ] Grid layout for competencies

### Phase 3: Tech Modern

#### PDF Template (`tech-modern.tsx`)

- [ ] Create two-column layout (32/68 split)
- [ ] Add categorized skills in sidebar
- [ ] Implement project cards
- [ ] Add certification badges
- [ ] Style with blue accent

#### HTML Preview (`generateTechModernHTML`)

- [ ] Implement card-based design in HTML
- [ ] Category pills for skills
- [ ] Match PDF exactly

### Phase 4: Integration

- [ ] Update template registry
- [ ] Add to toolbar dropdown
- [ ] Update template-styles.ts constants
- [ ] Test all 6 templates with all 3 size presets
- [ ] Verify ATS compatibility

---

## 5. File Structure

```
src/
├── lib/
│   └── template-styles.ts          # ADD: New template constants
├── modules/export/
│   ├── export.service.ts           # MODIFY: Add 3 HTML generators
│   └── templates/
│       ├── ats-single.tsx          # existing
│       ├── modern-two-col.tsx      # existing
│       ├── compact-pro.tsx         # existing
│       ├── creative-portfolio.tsx  # NEW
│       ├── executive-minimal.tsx   # NEW
│       └── tech-modern.tsx         # NEW
└── components/editor/
    └── toolbar.tsx                 # MODIFY: Add to dropdown
```

---

## 6. Constants to Add

### In `template-styles.ts`:

```typescript
export const TEMPLATE_CONFIGS = {
  "creative-portfolio": {
    sizes: {
      /* sizes */
    },
    spacing: {
      /* spacing */
    },
    layout: "two-column-left",
    accentColor: "#0D9488",
  },
  "executive-minimal": {
    sizes: {
      /* sizes */
    },
    spacing: {
      /* spacing */
    },
    layout: "single-column",
    accentColor: "#1a1a1a",
  },
  "tech-modern": {
    sizes: {
      /* sizes */
    },
    spacing: {
      /* spacing */
    },
    layout: "two-column-left",
    accentColor: "#2563eb",
  },
};
```

---

## 7. Testing Requirements

### Visual Testing

- [ ] Preview matches PDF exactly
- [ ] All 3 size presets work
- [ ] All 6 fonts work
- [ ] Mobile preview works

### ATS Testing

- [ ] Plain text extraction works
- [ ] No content lost in parsing
- [ ] Section order correct
- [ ] Dates parse correctly

### Edge Cases

- [ ] Long names don't break layout
- [ ] Many skills display properly
- [ ] Empty sections handled gracefully
- [ ] Multi-page content works

---

## 8. Performance Requirements

| Metric               | Requirement         |
| -------------------- | ------------------- |
| Preview render       | < 500ms             |
| PDF generation       | < 5s                |
| Bundle size increase | < 50KB per template |

---

## 9. Accessibility

- [ ] Semantic HTML structure
- [ ] Proper heading hierarchy
- [ ] Color contrast ratios met (4.5:1 minimum)
- [ ] Screen reader friendly
