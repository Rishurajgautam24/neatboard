# Quick Reference

## Problem

Preview ≠ Export. Users see one thing, get another.

## Solution

Single style system. Both preview and PDF read from same constants.

## Deliverables

| #   | Document        | Purpose                             |
| --- | --------------- | ----------------------------------- |
| 01  | PRD             | What & Why                          |
| 02  | User Stories    | Who & Acceptance Criteria           |
| 03  | Technical Specs | Specifications (not implementation) |
| 04  | Roadmap         | When & Who                          |

## Key Features

1. **WYSIWYG** - Preview matches export exactly
2. **A4 Preview** - True A4 dimensions visible
3. **Page Breaks** - Visual indicator for multi-page
4. **Font Options** - 6 industry-standard fonts
5. **Size Presets** - Compact, Standard, Comfortable

## Timeline

**5 days** total

## Fonts (Industry Standard)

| Font            | Use Case        |
| --------------- | --------------- |
| Times New Roman | Traditional/ATS |
| Arial           | Modern          |
| Georgia         | Elegant         |
| Calibri         | Clean           |
| Helvetica       | Professional    |
| Garamond        | Classic         |

## Constraints

- ✅ Must work on Vercel serverless
- ✅ Keep @react-pdf/renderer
- ✅ No Playwright/Puppeteer
- ✅ Backward compatible

## Files Changed

```
src/
├── lib/
│   └── template-styles.ts        [NEW]
├── modules/export/
│   ├── export.service.ts         [MODIFY]
│   └── templates/*.tsx           [MODIFY]
└── components/editor/
    ├── preview-panel.tsx         [MODIFY]
    └── toolbar.tsx               [MODIFY]
```
