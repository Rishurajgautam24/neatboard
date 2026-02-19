# Technical Specifications: WYSIWYG Fix

## Overview

This document specifies the technical approach to achieve 100% preview/export match across all 6 templates.

---

## 1. Page Break Detection System

### Current Implementation (Broken)

```typescript
// src/components/editor/preview-panel.tsx
const checkContentHeight = () => {
  if (iframeRef.current?.contentDocument?.body) {
    const height = iframeRef.current.contentDocument.body.scrollHeight;
    const pages = Math.ceil(height / contentHeightPx);
    setPageCount(Math.max(1, pages));
  }
};
```

**Problems:**

- `scrollHeight` unreliable for flexbox/grid layouts
- Timing issues - measurement happens before CSS applies
- Doesn't account for PDF page boundaries

### Proposed Solution

**Approach A: RequestAnimationFrame Polling (Recommended)**

```typescript
const checkContentHeight = () => {
  const iframe = iframeRef.current;
  if (!iframe?.contentDocument?.body) return;

  // Get actual rendered height including all children
  const body = iframe.contentDocument.body;
  const lastElement = body.lastElementChild;

  if (lastElement) {
    const rect = lastElement.getBoundingClientRect();
    const totalHeight = rect.bottom + mmToPx(PAGE.paddingBottom);
    const pages = Math.ceil(totalHeight / a4ContentHeightPx);
    setPageCount(Math.max(1, pages));
  }
};

// Poll until height stabilizes
useEffect(() => {
  let lastHeight = 0;
  let stableCount = 0;

  const poll = () => {
    const currentHeight = getContentHeight();
    if (currentHeight === lastHeight) {
      stableCount++;
      if (stableCount >= 3) return; // Height stable for 3 frames
    } else {
      stableCount = 0;
      lastHeight = currentHeight;
    }
    requestAnimationFrame(poll);
  };

  poll();
}, [previewHtml]);
```

**Why This Works:**

- Uses `getBoundingClientRect()` which accounts for actual rendered positions
- Polling until height stabilizes ensures CSS is fully applied
- Works with all layout types (flex, grid, block)

---

## 2. Template-Specific Layout Fixes

### Template 1: Modern Two-Column

**Issue:** Sidebar width percentage differs between HTML and PDF

**Fix:**

```typescript
// Ensure exact same percentage in both
const SIDEBAR_WIDTH = 33; // Use exact integer
const MAIN_WIDTH = 67;

// HTML
.sidebar { width: ${SIDEBAR_WIDTH}%; }
.main { width: ${MAIN_WIDTH}%; }

// PDF
sidebar: { width: `${SIDEBAR_WIDTH}%` },
main: { width: `${MAIN_WIDTH}%` },
```

### Template 2: Creative Portfolio

**Issue:** Sidebar border adds to width, causing overflow

**Fix:**

```typescript
// Use box-sizing: border-box in HTML
.sidebar {
  width: 30%;
  box-sizing: border-box; // Include border in width
  border-right: 2pt solid ${CREATIVE_ACCENT};
}

// PDF already uses border-box behavior
```

### Template 3: Tech Modern

**Issue:** Skill tags cause different line breaks

**Fix:**

```typescript
// Standardize skill tag sizing
const skillTag = {
  fontSize: 8, // Fixed size, not calculated
  paddingHorizontal: 5,
  paddingVertical: 2,
  margin: 2,
};
```

### Template 4: Compact Pro

**Issue:** Date column width causes text wrapping

**Fix:**

```typescript
// Use exact pt measurements
const DATE_COL_WIDTH = 85; // pt

// HTML
.date-col { width: ${DATE_COL_WIDTH}pt; }

// PDF
dateCol: { width: DATE_COL_WIDTH },
```

### Template 5: Executive Minimal

**Issue:** Line height and spacing differ

**Fix:**

```typescript
// Explicit line-height in both
lineHeight: 1.35, // Same exact value

// Ensure paragraph spacing matches
paragraphSpacing: 8, // pt
```

---

## 3. Shared Style Verification

Create a verification script to check template consistency:

```typescript
// tests/template-consistency.test.ts
describe("Template Style Consistency", () => {
  const templates = [
    "ats-single",
    "modern-two-col",
    "compact-pro",
    "creative-portfolio",
    "executive-minimal",
    "tech-modern",
  ];

  templates.forEach((templateId) => {
    test(`${templateId} has matching HTML and PDF sizes`, () => {
      const htmlSizes = extractHTMLSizes(templateId);
      const pdfSizes = extractPDFSizes(templateId);

      expect(htmlSizes).toEqual(pdfSizes);
    });
  });
});
```

---

## 4. Testing Strategy

### Visual Regression Tests

1. Create sample resume data for each template
2. Generate preview screenshot
3. Export PDF
4. Convert PDF to image
5. Compare with pixel-perfect tolerance (±2px)

### Test Cases

- [ ] Single page resume (all templates)
- [ ] Multi-page resume (all templates)
- [ ] Long name (compact mode)
- [ ] Many skills (sidebar overflow)
- [ ] Empty sections (graceful handling)

---

## 5. Implementation Checklist

### Phase 1: Page Break Fix

- [ ] Update `preview-panel.tsx` with RAF polling
- [ ] Test with all 6 templates
- [ ] Verify page count accuracy

### Phase 2: Layout Fixes

- [ ] Modern Two-Column: Fix sidebar width
- [ ] Creative Portfolio: Fix border-box
- [ ] Tech Modern: Fix skill tag sizing
- [ ] Compact Pro: Fix date column
- [ ] Executive Minimal: Fix line height

### Phase 3: Verification

- [ ] Run visual regression tests
- [ ] Check all 3 size presets (compact/standard/comfortable)
- [ ] Check all 6 fonts
- [ ] Verify on mobile preview

---

## 6. Rollback Plan

If issues arise:

1. Revert `preview-panel.tsx` changes
2. Keep existing templates functional
3. Fix templates one at a time
4. Deploy fixes incrementally
