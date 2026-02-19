# Quick Reference: WYSIWYG Fix

## Problem

Preview and Export don't match for 5 out of 6 templates. Only ATS Single works correctly.

## Root Causes

1. **Page break detection** fails on multi-column/flexbox layouts
2. **Layout measurements** differ between HTML and PDF rendering
3. **Timing issues** - content measured before CSS fully applies

## Solution Overview

### 1. Fix Page Break Detection

Replace `scrollHeight` with `getBoundingClientRect()` + RAF polling

### 2. Fix Template Layouts

| Template           | Issue           | Fix                |
| ------------------ | --------------- | ------------------ |
| Modern Two-Column  | Sidebar width   | Use exact 33%/67%  |
| Creative Portfolio | Border overflow | Add box-sizing     |
| Tech Modern        | Skill tag size  | Standardize to 8pt |
| Compact Pro        | Date column     | Fix 85pt width     |
| Executive Minimal  | Line height     | Set to 1.35        |

## Key Changes

### preview-panel.tsx

```typescript
// Before (broken)
const height = iframe.contentDocument.body.scrollHeight;

// After (fixed)
const rect = lastElement.getBoundingClientRect();
const height = rect.bottom + padding;
```

### Template Styles

```typescript
// Add to HTML templates
.sidebar {
  box-sizing: border-box; // Critical for Creative
}
```

## Testing Checklist

- [ ] ATS Single: preview = export
- [ ] Modern Two-Column: preview = export
- [ ] Compact Pro: preview = export
- [ ] Creative Portfolio: preview = export
- [ ] Executive Minimal: preview = export
- [ ] Tech Modern: preview = export
- [ ] Page break indicators show
- [ ] Multi-page content accurate

## Timeline

- **Days 1-2:** Page break fix
- **Days 3-5:** Template fixes
- **Day 6:** Testing

## Files to Modify

- `src/components/editor/preview-panel.tsx`
- `src/modules/export/templates/modern-two-col.tsx`
- `src/modules/export/templates/creative-portfolio.tsx`
- `src/modules/export/templates/tech-modern.tsx`
- `src/modules/export/templates/compact-pro.tsx`
- `src/modules/export/templates/executive-minimal.tsx`
- `src/modules/export/export.service.ts` (HTML generators)

---

**Status:** Ready for implementation
