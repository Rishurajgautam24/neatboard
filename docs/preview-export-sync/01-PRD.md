# PRD: Preview & Export Synchronization

## Problem Statement

Users experience visual inconsistency between the editor preview and the exported PDF. What they see in the preview does not match what they download, leading to frustration and repeated editing cycles.

**Business Impact:**

- Users don't trust the tool
- Extra support tickets
- Perceived as "low quality" product
- Potential churn

---

## Target Audience

| Persona            | Description                         | Pain Point                               |
| ------------------ | ----------------------------------- | ---------------------------------------- |
| **Job Seeker**     | Applying to multiple roles          | Wastes time re-editing after export      |
| **Career Changer** | Needs polished, professional resume | Inconsistent output looks unprofessional |
| **Student**        | First-time resume builder           | Confused by preview/export mismatch      |

---

## Current State Analysis

### What Works

- Preview panel renders quickly
- PDF export generates valid documents
- All 3 templates functional
- Zoom controls work

### What's Broken

| Issue               | Severity     | User Impact              |
| ------------------- | ------------ | ------------------------ |
| Preview ≠ Export    | **Critical** | WYSIWYG broken           |
| No A4 visual guide  | High         | Can't gauge page breaks  |
| No font options     | Medium       | Limited customization    |
| No overflow warning | High         | Content cut off silently |

---

## Success Metrics

| Metric                        | Current | Target      |
| ----------------------------- | ------- | ----------- |
| Preview/Export match rate     | ~60%    | **100%**    |
| User re-export attempts       | 2.3 avg | **1.0 avg** |
| Support tickets on formatting | ~5/week | **0/week**  |

---

## Scope

### In Scope (MVP)

- [x] Sync preview to match PDF exactly
- [x] A4 size indicator in preview
- [x] Page break visualization
- [x] Standard font options (industry norms)

### Out of Scope (Future)

- Custom font uploads
- Per-section font changes
- Custom page sizes
- Watermarking

---

## Constraints

| Constraint                   | Reason                     |
| ---------------------------- | -------------------------- |
| Vercel Serverless            | No heavy browser runtimes  |
| Existing @react-pdf/renderer | Keep current PDF system    |
| No breaking changes          | Existing resumes must work |

---

## MoSCoW Prioritization

| Priority   | Feature               | Rationale               |
| ---------- | --------------------- | ----------------------- |
| **MUST**   | Preview = Export      | Core value prop         |
| **MUST**   | A4 preview sizing     | User expectation        |
| **SHOULD** | Page break indicator  | Prevents surprises      |
| **SHOULD** | Standard font options | Industry expectation    |
| **COULD**  | Overflow warning      | Nice UX enhancement     |
| **WON'T**  | Custom fonts          | Security/legal concerns |

---

## Dependencies

- None external
- Internal: Current template system must be refactored

---

## Timeline

| Phase   | Duration | Deliverable          |
| ------- | -------- | -------------------- |
| Phase 1 | 1 day    | Unified style system |
| Phase 2 | 2 days   | Preview sync         |
| Phase 3 | 1 day    | Font options         |
| Phase 4 | 1 day    | Testing & polish     |

**Total: 5 days**
