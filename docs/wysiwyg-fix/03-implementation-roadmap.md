# Implementation Roadmap: WYSIWYG Fix

## Overview

6-day implementation plan to achieve 100% preview/export match.

---

## Phase 1: Diagnostic & Page Break Fix (Days 1-2)

### Day 1: Root Cause Analysis

**Morning (4 hours)**

- Analyze each template's preview vs export differences
- Document specific layout issues
- Identify measurement problems in `preview-panel.tsx`

**Afternoon (4 hours)**

- Implement RAF polling for height detection
- Test with single-column template (ATS)
- Test with multi-column template (Modern)

**Deliverables:**

- [ ] Documented list of issues per template
- [ ] Working page break detection for all templates

### Day 2: Page Break Indicator Fix

**Morning (4 hours)**

- Implement `getBoundingClientRect()` measurement
- Add polling until height stabilizes
- Add page break line positioning logic

**Afternoon (4 hours)**

- Test page indicators with all 6 templates
- Test with multi-page content
- Fix any edge cases

**Deliverables:**

- [ ] Page break indicators show for all templates
- [ ] Accurate page count display

---

## Phase 2: Template Layout Fixes (Days 3-5)

### Day 3: Modern, Creative, Tech Templates

**Morning (4 hours) - Modern Two-Column**

- Fix sidebar/main width percentages
- Verify exact 33%/67% split in both HTML and PDF
- Test with various content lengths

**Afternoon (4 hours) - Creative Portfolio**

- Fix box-sizing for sidebar border
- Adjust sidebar width (30%)
- Fix name breaking issues

**Evening (2 hours) - Tech Modern**

- Standardize skill tag sizes
- Fix project card spacing
- Test skill tag wrapping

### Day 4: Compact Pro & Executive Minimal

**Morning (4 hours) - Compact Pro**

- Fix date column width (85pt)
- Verify grid layout alignment
- Test with long dates

**Afternoon (4 hours) - Executive Minimal**

- Fix line-height consistency
- Verify paragraph spacing
- Test single-column flow

### Day 5: Cross-Template Testing

**Morning (4 hours)**

- Test all 6 templates with same content
- Compare preview vs export side-by-side
- Fix any remaining discrepancies

**Afternoon (4 hours)**

- Test all 3 size presets
- Test all 6 fonts
- Test multi-page scenarios

---

## Phase 3: Testing & Polish (Day 6)

### Day 6: Verification & Documentation

**Morning (4 hours)**

- Visual regression testing
- Create test screenshots for all templates
- Compare preview vs export pixel-by-pixel

**Afternoon (4 hours)**

- Mobile preview testing
- Performance testing
- Update documentation

**Deliverables:**

- [ ] All 6 templates: preview = export
- [ ] Page break indicators working
- [ ] Test evidence documented

---

## Daily Standup Checklist

### Each Day:

- [ ] Previous day's fixes still working
- [ ] Build succeeds
- [ ] No TypeScript errors
- [ ] ESLint passes
- [ ] Tested with real resume data

---

## Risk Mitigation

| Risk                 | Mitigation                          |
| -------------------- | ----------------------------------- |
| Template complexity  | Fix one template at a time          |
| Measurement accuracy | Multiple verification attempts      |
| Breaking existing    | Test ATS template after each change |
| Time overrun         | Prioritize top 3 templates first    |

---

## Success Criteria

- ✅ All 6 templates: preview matches export
- ✅ Page break indicators show correctly
- ✅ Multi-page content handled properly
- ✅ All size presets work
- ✅ All fonts work
- ✅ Mobile preview functional
- ✅ Build passes

---

## Post-Implementation

**Week 1:**

- Monitor user feedback
- Check error rates
- Verify fix effectiveness

**Week 2:**

- Analyze re-export rates
- Gather user feedback
- Plan improvements
