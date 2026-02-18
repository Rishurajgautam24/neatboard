# User Stories & Acceptance Criteria

## Epic: Preview & Export Synchronization

---

## US-1: Accurate A4 Preview Display

**As a** job seeker  
**I want to** see my resume in exact A4 dimensions in the preview  
**So that** I know exactly how it will appear when printed

### Acceptance Criteria

```gherkin
GIVEN I am editing a resume
WHEN I look at the preview panel
THEN the content is displayed in A4 proportions (210mm × 297mm)

GIVEN the preview is displayed
WHEN I compare it to the exported PDF
THEN the content area, margins, and proportions match exactly

GIVEN I am on a mobile device
WHEN I view the preview
THEN I can zoom in/out while maintaining A4 aspect ratio
```

### Priority: P0 (MUST)

---

## US-2: WYSIWYG Preview-Export Match

**As a** user  
**I want to** see the exact same formatting in preview and PDF export  
**So that** I don't waste time re-editing after export

### Acceptance Criteria

```gherkin
GIVEN I have edited my resume
WHEN I export to PDF
THEN the following match exactly between preview and PDF:
  | Element | Match Required |
  |---------|---------------|
  | Font family | ✓ |
  | Font sizes | ✓ |
  | Line spacing | ✓ |
  | Margins | ✓ |
  | Section spacing | ✓ |
  | Text alignment | ✓ |
  | Bullet formatting | ✓ |

GIVEN I change any content
WHEN the preview updates
THEN the changes appear in the same position as they would in PDF

GIVEN I am using any of the 3 templates
WHEN I compare preview vs export
THEN all templates have consistent output
```

### Priority: P0 (MUST)

---

## US-3: Page Break Visualization

**As a** user with a multi-page resume  
**I want to** see where page breaks occur in the preview  
**So that** I can adjust content to avoid awkward breaks

### Acceptance Criteria

```gherkin
GIVEN my resume content exceeds one A4 page
WHEN I view the preview
THEN I see a visual indicator showing where the page break occurs

GIVEN the page break indicator is visible
WHEN I adjust content
THEN the page break indicator updates in real-time

GIVEN content spans across a page break
WHEN I export to PDF
THEN the content splits at the indicated position
```

### Priority: P1 (SHOULD)

---

## US-4: Standard Font Selection

**As a** user  
**I want to** choose from industry-standard fonts  
**So that** my resume looks professional and ATS-compatible

### Acceptance Criteria

```gherkin
GIVEN I am editing a resume
WHEN I access font settings
THEN I see the following font options:
  | Font | Use Case | ATS Safe |
  |------|----------|----------|
  | Times New Roman | Traditional | ✓ |
  | Arial | Modern | ✓ |
  | Georgia | Elegant | ✓ |
  | Calibri | Clean | ✓ |
  | Helvetica | Professional | ✓ |
  | Garamond | Classic | ✓ |

GIVEN I select a different font
WHEN the preview updates
THEN the font change is reflected immediately

GIVEN I select a font
WHEN I export to PDF
THEN the exported PDF uses the exact same font

GIVEN my resume uses a selected font
WHEN an ATS scans my PDF
THEN all text is readable (no custom fonts that break ATS)
```

### Priority: P1 (SHOULD)

---

## US-5: Font Size Presets

**As a** user  
**I want to** adjust font sizes using standard presets  
**So that** I can fit more or less content while maintaining readability

### Acceptance Criteria

```gherkin
GIVEN I am editing a resume
WHEN I access font size settings
THEN I see these presets:
  | Preset | Body Size | Use Case |
  |--------|-----------|----------|
  | Compact | 9pt | Extensive experience |
  | Standard | 10pt | Normal use |
  | Comfortable | 11pt | Senior/fewer roles |

GIVEN I select a size preset
WHEN the preview updates
THEN all font sizes scale proportionally:
  - Name: preset + 14pt
  - Section titles: preset + 3pt
  - Body: preset value
  - Small text: preset - 1pt

GIVEN I change size preset
WHEN I export to PDF
THEN the exported PDF matches the preview exactly
```

### Priority: P2 (COULD)

---

## US-6: Content Overflow Warning

**As a** user  
**I want to** be warned when my content exceeds one page  
**So that** I can decide to edit or accept multi-page output

### Acceptance Criteria

```gherkin
GIVEN my resume content exceeds one A4 page
WHEN I view the preview
THEN I see a warning indicator

GIVEN the overflow warning is shown
WHEN I hover over it
THEN I see: "Content exceeds 1 page. Current: X pages"

GIVEN I reduce content to fit one page
WHEN the preview updates
THEN the warning disappears automatically
```

### Priority: P2 (COULD)

---

## Definition of Done

- [ ] All acceptance criteria pass
- [ ] Preview matches PDF pixel-perfect for all 3 templates
- [ ] Works on mobile, tablet, desktop
- [ ] No performance regression (preview < 500ms)
- [ ] Export works on Vercel serverless
- [ ] Tested with real user resumes
