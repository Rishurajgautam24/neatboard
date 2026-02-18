# Implementation Roadmap: 3 New Templates

## Overview

7-day implementation plan to add 3 professional resume templates to the existing system.

---

## Phase 1: Creative Portfolio Template (Days 1-2)

### Day 1: PDF Template

**Morning (4 hours)**

- Create `creative-portfolio.tsx` PDF template
- Implement two-column layout (25% sidebar / 75% main)
- Build sidebar components: name, contact, skills, links, certs
- Style with teal accent color (#0D9488)

**Afternoon (4 hours)**

- Build main area: summary, experience, projects, education
- Add size preset support (compact/standard/comfortable)
- Add font family support
- Test PDF generation

**Deliverables:**

- [ ] `creative-portfolio.tsx` PDF template
- [ ] Template renders without errors
- [ ] All sections display correctly

### Day 2: HTML Preview & Integration

**Morning (4 hours)**

- Create `generateCreativePortfolioHTML()` function
- Implement same layout in HTML/CSS
- Use pt units for exact sizing match
- Add semantic HTML for ATS compatibility

**Afternoon (4 hours)**

- Update `export.service.ts` with new HTML generator
- Add to template registry
- Test preview vs PDF comparison
- Fix any sizing mismatches

**Deliverables:**

- [ ] HTML preview generator
- [ ] Preview matches PDF
- [ ] ATS-compatible HTML structure

---

## Phase 2: Executive Minimal Template (Days 3-4)

### Day 3: PDF Template

**Morning (4 hours)**

- Create `executive-minimal.tsx` PDF template
- Implement single-column layout
- Design elegant header with name and title
- Add executive summary section

**Afternoon (4 hours)**

- Build core competencies grid (3-column)
- Style with monochromatic palette
- Add professional experience with detailed entries
- Add education and board positions

**Deliverables:**

- [ ] `executive-minimal.tsx` PDF template
- [ ] Single-column layout working
- [ ] Premium visual feel achieved

### Day 4: HTML Preview & Integration

**Morning (4 hours)**

- Create `generateExecutiveMinimalHTML()` function
- Implement single-column in HTML
- Match PDF spacing exactly
- Add grid layout for competencies

**Afternoon (4 hours)**

- Update `export.service.ts`
- Add to template registry
- Test all size presets
- Fix layout issues

**Deliverables:**

- [ ] HTML preview generator
- [ ] Preview matches PDF
- [ ] Grid layout working

---

## Phase 3: Tech Modern Template (Days 5-6)

### Day 5: PDF Template

**Morning (4 hours)**

- Create `tech-modern.tsx` PDF template
- Implement two-column layout (32% sidebar / 68% main)
- Build categorized skills sidebar
- Add certification badges

**Afternoon (4 hours)**

- Build project cards with tech stack
- Add GitHub/portfolio links
- Style with blue accent (#2563eb)
- Add open source section support

**Deliverables:**

- [ ] `tech-modern.tsx` PDF template
- [ ] Card-based design working
- [ ] Skills categorization implemented

### Day 6: HTML Preview & Integration

**Morning (4 hours)**

- Create `generateTechModernHTML()` function
- Implement card layout in HTML/CSS
- Add skill category pills
- Match PDF styling

**Afternoon (4 hours)**

- Update `export.service.ts`
- Add to template registry
- Update toolbar dropdown
- Test all combinations

**Deliverables:**

- [ ] HTML preview generator
- [ ] Preview matches PDF
- [ ] Cards render correctly

---

## Phase 4: Testing & Polish (Day 7)

### Morning (4 hours): Testing

**Visual Testing**

- [ ] Test all 6 templates × 3 size presets = 18 combinations
- [ ] Compare preview vs PDF for each
- [ ] Test with sample resume data
- [ ] Mobile preview check

**ATS Testing**

- [ ] Plain text extraction test
- [ ] Section order verification
- [ ] Date parsing check
- [ ] Link extraction test

**Edge Cases**

- [ ] Very long names
- [ ] Many skills (20+)
- [ ] Empty sections
- [ ] Multi-page content

### Afternoon (4 hours): Polish & Integration

**UI Integration**

- [ ] Update toolbar dropdown with descriptions
- [ ] Group templates by category (if needed)
- [ ] Add template preview thumbnails (future)

**Performance**

- [ ] Measure bundle size
- [ ] Check preview render time
- [ ] Verify PDF export speed

**Documentation**

- [ ] Update user documentation
- [ ] Add template descriptions
- [ ] Create usage examples

**Deliverables:**

- [ ] All tests passing
- [ ] No visual discrepancies
- [ ] Performance requirements met
- [ ] Documentation updated

---

## Daily Standup Checklist

### Each Day, Verify:

- [ ] Code compiles without errors
- [ ] No TypeScript errors
- [ ] ESLint passes
- [ ] Build succeeds
- [ ] Preview renders correctly
- [ ] PDF exports correctly

---

## Testing Matrix

### Template × Size Preset × Font

| Template  | Compact | Standard | Comfortable | Fonts Tested |
| --------- | ------- | -------- | ----------- | ------------ |
| Creative  | ✓       | ✓        | ✓           | All 6        |
| Executive | ✓       | ✓        | ✓           | All 6        |
| Tech      | ✓       | ✓        | ✓           | All 6        |
| ATS       | ✓       | ✓        | ✓           | All 6        |
| Modern    | ✓       | ✓        | ✓           | All 6        |
| Compact   | ✓       | ✓        | ✓           | All 6        |

**Total: 18 template/preset combinations × 6 fonts = 108 test cases**

---

## Risk Mitigation

| Risk                       | Day     | Mitigation                         |
| -------------------------- | ------- | ---------------------------------- |
| Layout breaks with content | 2, 4, 6 | Test with edge case data           |
| Preview/PDF mismatch       | 2, 4, 6 | Pixel-perfect comparison           |
| Bundle too large           | 7       | Code splitting if needed           |
| ATS parsing fails          | 7       | Use semantic HTML, test extraction |

---

## Success Criteria

- ✅ All 3 new templates implemented
- ✅ Preview matches PDF for all templates
- ✅ All 6 templates work with all 3 size presets
- ✅ All 6 fonts work with all templates
- ✅ ATS compatibility maintained (95%+ score)
- ✅ Build succeeds with no errors
- ✅ Performance within limits
- ✅ Mobile preview functional

---

## Post-Launch Monitoring

**Week 1:**

- Monitor error rates
- Check user adoption
- Gather feedback

**Week 2-4:**

- Analyze template usage patterns
- Identify popular combinations
- Plan improvements

---

## Rollback Plan

If critical issues found:

1. Disable new templates in dropdown (comment out)
2. Keep existing 3 templates fully functional
3. Fix issues in isolation
4. Re-enable after testing
