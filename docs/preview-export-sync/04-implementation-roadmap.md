# Implementation Roadmap

## Overview

5-day implementation plan to achieve preview/export synchronization with font customization.

---

## Phase 1: Unified Style System (Day 1)

### Objective

Create a single source of truth for all styling that both preview and PDF consume.

### Tasks

| Task                                                  | Hours | Owner |
| ----------------------------------------------------- | ----- | ----- |
| Create `template-styles.ts` with all shared constants | 2     | FE    |
| Define font mappings (web → PDF)                      | 1     | FE    |
| Define size presets with calculations                 | 1     | FE    |
| Define color constants                                | 0.5   | FE    |
| Define spacing/margin constants                       | 1     | FE    |
| Unit tests for style utilities                        | 1     | FE    |

### Deliverables

- [ ] `src/lib/template-styles.ts`
- [ ] Style constants documented
- [ ] Unit tests passing

### Dependencies

- None

---

## Phase 2: Update PDF Templates (Day 2)

### Objective

Refactor all 3 PDF templates to use shared style constants.

### Tasks

| Task                                             | Hours | Owner |
| ------------------------------------------------ | ----- | ----- |
| Update `ats-single.tsx` to use shared styles     | 1.5   | FE    |
| Update `modern-two-col.tsx` to use shared styles | 1.5   | FE    |
| Update `compact-pro.tsx` to use shared styles    | 1.5   | FE    |
| Add font prop support to templates               | 1     | FE    |
| Add size preset support to templates             | 1     | FE    |
| Test PDF exports for all templates               | 1     | FE    |

### Deliverables

- [ ] PDF templates using shared constants
- [ ] Font selection working in PDF
- [ ] Size presets working in PDF
- [ ] Visual verification for all 3 templates

### Dependencies

- Phase 1 complete

---

## Phase 3: Rewrite Preview Generator (Day 3)

### Objective

Replace `generateResumeHTML()` to produce output matching PDF exactly.

### Tasks

| Task                                    | Hours | Owner |
| --------------------------------------- | ----- | ----- |
| Rewrite ATS template HTML generator     | 1.5   | FE    |
| Rewrite Modern template HTML generator  | 1.5   | FE    |
| Rewrite Compact template HTML generator | 1.5   | FE    |
| Add font-family support                 | 1     | FE    |
| Add size preset support                 | 1     | FE    |
| Add print CSS for accurate rendering    | 0.5   | FE    |

### Deliverables

- [ ] New `generateResumeHTML()` using shared styles
- [ ] Preview matches PDF for all templates
- [ ] Font selection reflects in preview
- [ ] Size presets reflect in preview

### Dependencies

- Phase 1 complete

---

## Phase 4: Preview Panel Enhancements (Day 4)

### Objective

Add A4 indicators, page breaks, and overflow warnings to preview UI.

### Tasks

| Task                                           | Hours | Owner |
| ---------------------------------------------- | ----- | ----- |
| Add A4 sizing enforcement to preview container | 1     | FE    |
| Implement page break indicator component       | 1.5   | FE    |
| Add overflow detection logic                   | 1     | FE    |
| Add page count status indicator                | 1     | FE    |
| Add overflow warning UI                        | 0.5   | FE    |
| Test multi-page scenarios                      | 1     | FE    |

### Deliverables

- [ ] Preview shows exact A4 proportions
- [ ] Page break line visible for multi-page
- [ ] Status bar shows page count
- [ ] Warning appears for excessive pages

### Dependencies

- Phase 3 complete

---

## Phase 5: Font Selection UI (Day 4-5)

### Objective

Add UI controls for font and size preset selection.

### Tasks

| Task                                   | Hours | Owner |
| -------------------------------------- | ----- | ----- |
| Add font selector to editor toolbar    | 1.5   | FE    |
| Add size preset selector               | 1     | FE    |
| Update editor store for style settings | 1     | FE    |
| Wire selectors to preview + autosave   | 1     | FE    |
| Add autosave for style changes         | 0.5   | FE    |

### Deliverables

- [ ] Font dropdown in toolbar
- [ ] Size preset dropdown in toolbar
- [ ] Changes reflect immediately in preview
- [ ] Changes autosave to database

### Dependencies

- Phase 2 and 3 complete

---

## Phase 6: Testing & Polish (Day 5)

### Objective

Ensure everything works end-to-end across all scenarios.

### Tasks

| Task                                    | Hours | Owner |
| --------------------------------------- | ----- | ----- |
| Visual comparison tests (all templates) | 2     | QA    |
| Mobile responsive testing               | 1     | QA    |
| Multi-page scenario testing             | 1     | QA    |
| Font switching stress test              | 0.5   | QA    |
| Performance profiling                   | 1     | FE    |
| Bug fixes                               | 1.5   | FE    |

### Deliverables

- [ ] All templates: preview = PDF
- [ ] Mobile preview works correctly
- [ ] No performance regression
- [ ] All bugs resolved

### Dependencies

- All previous phases

---

## Gantt Chart

```
Day 1: [====Phase 1====]
Day 2:          [====Phase 2====]
Day 3:                    [====Phase 3====]
Day 4:                              [==Phase 4==][==Phase 5==]
Day 5:                                        [====Phase 6====]
```

---

## Risk Register

| Risk                                    | Probability | Impact   | Mitigation                          |
| --------------------------------------- | ----------- | -------- | ----------------------------------- |
| Font rendering differs between browsers | Medium      | High     | Test across Chrome, Firefox, Safari |
| PDF font embedding issues               | Low         | High     | Use standard PDF fonts              |
| Performance regression                  | Low         | Medium   | Profile before/after                |
| Existing resumes break                  | Low         | Critical | Add defaults, migration script      |

---

## Rollback Plan

If critical issues found in production:

1. **Feature Flag:** Disable font selection UI, revert to defaults
2. **Quick Fix:** Revert preview generator, keep PDF unchanged
3. **Full Rollback:** Revert all changes, restore previous version

---

## Success Checklist

- [ ] Preview matches PDF for all 3 templates
- [ ] A4 preview sizing accurate
- [ ] Page break indicator works
- [ ] Font selection works (6 fonts)
- [ ] Size presets work (3 options)
- [ ] Overflow warning displays
- [ ] Mobile responsive
- [ ] Performance within limits
- [ ] Works on Vercel serverless
- [ ] No breaking changes to existing resumes
