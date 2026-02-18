# Technical Specifications

## Overview

This document specifies **what** the system must do. Implementation details are left to engineering.

---

## 1. A4 Preview System

### Requirement

The preview panel must display resume content in exact A4 dimensions (210mm × 297mm).

### Specifications

| Spec         | Value          | Notes                            |
| ------------ | -------------- | -------------------------------- |
| Width        | 210mm          | A4 standard                      |
| Height       | 297mm          | A4 standard                      |
| Margins      | 12mm all sides | Match PDF export                 |
| Aspect Ratio | 210:297        | Must maintain at all zoom levels |

### Behavior

- Preview container shows A4 proportions
- Content scales with zoom while maintaining aspect ratio
- Page margins are visible (not hidden by overflow)

---

## 2. Style Synchronization

### Requirement

All visual styling must be identical between preview and PDF export.

### Style Properties (Must Match)

| Category       | Properties                                       |
| -------------- | ------------------------------------------------ |
| **Typography** | Font family, font size, font weight, line height |
| **Spacing**    | Margins, padding, gaps between elements          |
| **Layout**     | Column widths, alignment, positioning            |
| **Colors**     | Text color, borders, backgrounds                 |
| **Lists**      | Bullet style, indentation, spacing               |

### Per-Template Specifications

#### ATS Single Column

| Element        | Size | Weight |
| -------------- | ---- | ------ |
| Name           | 24pt | Bold   |
| Section titles | 14pt | Bold   |
| Body text      | 11pt | Normal |
| Contact info   | 11pt | Normal |
| Bullets        | 10pt | Normal |

#### Modern Two Column

| Element        | Size | Weight |
| -------------- | ---- | ------ |
| Name           | 18pt | Bold   |
| Section titles | 11pt | Bold   |
| Body text      | 10pt | Normal |
| Contact info   | 9pt  | Normal |
| Bullets        | 9pt  | Normal |

#### Compact Pro

| Element        | Size | Weight |
| -------------- | ---- | ------ |
| Name           | 18pt | Bold   |
| Section titles | 11pt | Bold   |
| Body text      | 9pt  | Normal |
| Contact info   | 9pt  | Normal |
| Bullets        | 9pt  | Normal |

---

## 3. Font System

### Requirement

Users must be able to select from industry-standard, ATS-safe fonts.

### Approved Font List

| Font            | Category   | Web Fallback    | PDF Name            |
| --------------- | ---------- | --------------- | ------------------- |
| Times New Roman | Serif      | Times, Georgia  | Times-Roman         |
| Arial           | Sans-serif | Helvetica       | Helvetica           |
| Georgia         | Serif      | Times New Roman | Times-Roman (close) |
| Calibri         | Sans-serif | Arial           | Helvetica (close)   |
| Helvetica       | Sans-serif | Arial           | Helvetica           |
| Garamond        | Serif      | Georgia         | Times-Roman (close) |

### Font Pairing Rules

- One font per resume (no mixing)
- Font applies to all text elements
- Sizes remain proportional per template

---

## 4. Font Size System

### Requirement

Users can adjust overall sizing with presets that maintain proportions.

### Size Presets

| Preset      | Body Size | Name | Section Title | Small |
| ----------- | --------- | ---- | ------------- | ----- |
| Compact     | 9pt       | 23pt | 12pt          | 8pt   |
| Standard    | 10pt      | 24pt | 13pt          | 9pt   |
| Comfortable | 11pt      | 25pt | 14pt          | 10pt  |

### Constraints

- Presets only, no custom sizes (prevents bad typography)
- All elements scale together (maintains hierarchy)
- Per-resume setting, not global

---

## 5. Page Break System

### Requirement

Users must see where pages break in multi-page resumes.

### Specifications

| Spec                     | Value                                 |
| ------------------------ | ------------------------------------- |
| Break indicator position | At 297mm height (minus margins)       |
| Indicator style          | Dashed line, subtle color             |
| Label                    | "Page Break" on hover                 |
| Multi-page support       | Show indicator for each page boundary |

### Behavior

- Indicator appears when content exceeds one page
- Updates in real-time as content changes
- Does not appear in exported PDF (only preview)

---

## 6. Overflow Warning System

### Requirement

Users must be notified when content exceeds page limits.

### Warning Levels

| Level   | Condition | Message                               |
| ------- | --------- | ------------------------------------- |
| None    | ≤ 1 page  | No warning                            |
| Info    | > 1 page  | "X pages" indicator                   |
| Warning | > 2 pages | "Consider condensing for readability" |

### Display

- Status bar shows current page count
- Color coding: green (1 page), yellow (2 pages), red (3+ pages)

---

## 7. Data Model Changes

### Resume Content Schema Extension

```typescript
interface ResumeContent {
  personal: PersonalInfo;
  sections: Section[];
  templateId: string;

  // NEW FIELDS
  style: {
    font: FontOption; // "times" | "arial" | "georgia" | "calibri" | "helvetica" | "garamond"
    sizePreset: SizePreset; // "compact" | "standard" | "comfortable"
  };
}
```

### Default Values

- Font: "times" for ATS template, "arial" for others
- Size preset: "standard"

---

## 8. Performance Requirements

| Metric                 | Target      |
| ---------------------- | ----------- |
| Preview render time    | < 500ms     |
| Preview update on edit | < 200ms     |
| PDF export time        | < 5 seconds |
| Initial preview load   | < 1 second  |

---

## 9. Compatibility Requirements

### Platforms

- ✅ Vercel serverless (current deployment)
- ✅ Modern browsers (Chrome, Firefox, Safari, Edge)
- ✅ Mobile responsive preview

### PDF Readers

- ✅ Adobe Acrobat
- ✅ Preview (macOS)
- ✅ Chrome PDF viewer
- ✅ ATS systems (text extraction works)

---

## 10. Constraints

| Constraint               | Reason                        |
| ------------------------ | ----------------------------- |
| Keep @react-pdf/renderer | Works on Vercel serverless    |
| No Playwright/Puppeteer  | Exceeds Vercel limits         |
| No custom font uploads   | Security + ATS compatibility  |
| Backward compatible      | Existing resumes keep working |
