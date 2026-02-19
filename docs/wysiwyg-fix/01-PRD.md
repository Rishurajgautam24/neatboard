# PRD: WYSIWYG Preview-Export Synchronization Fix

## Problem Statement

**Critical Issue:** Preview and Export do not match for 5 out of 6 templates. Only ATS Single Column template shows accurate WYSIWYG (What You See Is What You Get) behavior.

### Current State

| Template           | Preview = Export? | Page Break Indicator? |
| ------------------ | ----------------- | --------------------- |
| ATS Single         | ✅ Yes            | ✅ Shows              |
| Modern Two-Column  | ❌ No             | ❌ Missing            |
| Compact Pro        | ❌ No             | ❌ Missing            |
| Creative Portfolio | ❌ No             | ❌ Missing            |
| Executive Minimal  | ❌ No             | ❌ Missing            |
| Tech Modern        | ❌ No             | ❌ Missing            |

### User Impact

- Users cannot trust the preview
- Wasted time re-editing after export
- Perceived product quality issues
- Potential churn

---

## Root Cause Analysis

### Issue 1: Page Break Indicator Detection

**Problem:** The `preview-panel.tsx` component calculates content height and page breaks using `iframe.contentDocument.body.scrollHeight`, but this measurement is unreliable for certain HTML structures.

**Evidence:**

- Single-column layouts (ATS) work because content flows naturally
- Multi-column layouts (Modern, Creative, Tech) and complex layouts (Executive) fail because:
  - Flexbox/Grid containers report different heights
  - Iframe load timing varies by template complexity
  - Content measurement happens before CSS fully applies

### Issue 2: Layout Mismatch

**Problem:** HTML preview uses CSS pt units, but the rendering engines differ:

- **Preview:** Browser rendering engine (WebKit/Blink)
- **Export:** @react-pdf/renderer (PDF rendering engine)

**Specific Issues by Template:**

1. **Modern Two-Column:** Sidebar/main content ratio differs between HTML and PDF
2. **Compact Pro:** Date column widths cause text wrapping issues
3. **Creative Portfolio:** Sidebar border and padding cause overflow
4. **Executive Minimal:** Single-column layout causes different line breaks
5. **Tech Modern:** Skill tags and project cards render at different sizes

---

## User Stories

### US-1: Universal Page Break Indicator

**As a** user editing a resume  
**I want to** see page break indicators for all templates  
**So that** I know where my content will split across pages

**Acceptance Criteria:**

```gherkin
Given I am using any of the 6 templates
When my content exceeds one A4 page
Then I see a "Page 2 starts here" indicator at the correct position
```

### US-2: WYSIWYG Accuracy

**As a** user preparing to export  
**I want** the preview to match the exported PDF exactly  
**So that** I don't waste time re-editing

**Acceptance Criteria:**

```gherkin
Given I am viewing the preview
When I export to PDF
Then the PDF is visually identical to the preview
```

### US-3: Multi-Page Content Handling

**As a** user with extensive experience  
**I want** to see accurate multi-page previews  
**So that** I can optimize my content layout

**Acceptance Criteria:**

```gherkin
Given my resume spans multiple pages
When I view the preview
Then I see accurate page count and break positions
And the exported PDF matches this pagination
```

---

## Success Metrics

| Metric                        | Current             | Target               |
| ----------------------------- | ------------------- | -------------------- |
| Preview/Export Match Rate     | 17% (1/6 templates) | 100% (6/6 templates) |
| Page Break Indicator Accuracy | 17%                 | 100%                 |
| User Re-export Rate           | High                | < 10%                |

---

## MoSCoW Prioritization

| Priority   | Feature                                         | Rationale                 |
| ---------- | ----------------------------------------------- | ------------------------- |
| **MUST**   | Fix page break indicators for all templates     | Core functionality broken |
| **MUST**   | Fix layout mismatches (Modern, Creative, Tech)  | Most popular templates    |
| **SHOULD** | Fix Compact Pro and Executive layouts           | Complete coverage         |
| **COULD**  | Add visual page boundaries in preview           | UX enhancement            |
| **WON'T**  | Rewrite with Playwright (previously considered) | Too complex for Vercel    |

---

## Out of Scope

- Adding new templates until existing ones are fixed
- Custom font uploads
- Animation in preview
- Real-time collaborative editing

---

## Timeline

| Phase                   | Duration | Deliverable                           |
| ----------------------- | -------- | ------------------------------------- |
| Phase 1: Diagnostic     | 1 day    | Root cause analysis for each template |
| Phase 2: Page Break Fix | 1 day    | Universal page break detection        |
| Phase 3: Layout Fixes   | 3 days   | Fix all 5 templates                   |
| Phase 4: Testing        | 1 day    | Visual regression testing             |

**Total: 6 days**
