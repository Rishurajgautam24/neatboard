# Migration Guide: Playwright → `@react-pdf/renderer`

## Overview

This document provides the step-by-step migration plan for replacing Playwright with `@react-pdf/renderer`. The migration touches **4 source files**, **2 config files**, and **~10 doc files**.

---

## Phase 1: Install & Setup (30 min)

### 1.1 Install `@react-pdf/renderer`

```bash
pnpm add @react-pdf/renderer
```

### 1.2 Remove Playwright

```bash
pnpm remove playwright @playwright/test
```

### 1.3 Clean `next.config.ts`

```diff
const nextConfig: NextConfig = {
-  serverExternalPackages: ['playwright'],
};
```

### 1.4 Register Custom Fonts (Optional)

If you want Georgia, Helvetica, or Arial to match the current HTML templates exactly:

```tsx
// src/lib/pdf-fonts.ts
import { Font } from '@react-pdf/renderer';

Font.register({
  family: 'Georgia',
  src: '/fonts/Georgia.ttf',         // Place in public/fonts/
});

Font.register({
  family: 'Georgia',
  fontWeight: 'bold',
  src: '/fonts/Georgia-Bold.ttf',
});

// Or use built-in alternatives:
// 'Times-Roman' ≈ Georgia
// 'Helvetica'   = Helvetica (already built-in)
// 'Helvetica'   ≈ Arial
```

> [!TIP]
> `@react-pdf/renderer` ships with 5 built-in font families: `Courier`, `Helvetica`, `Times-Roman`, `Symbol`, `ZapfDingbats`. Using these avoids font file registration entirely.

---

## Phase 2: Create React PDF Template Components (2–3 days)

### Architecture

```
src/
  modules/
    export/
      export.service.ts        ← Rewrite (remove Playwright, use pdf().toBuffer())
      templates/               ← NEW folder
        ats-single.tsx         ← NEW
        modern-two-col.tsx     ← NEW
        compact-pro.tsx        ← NEW
        shared-styles.ts       ← NEW (common style tokens)
        template-registry.ts   ← NEW (templateId → component mapping)
```

### 2.1 Shared Style Tokens

```tsx
// src/modules/export/templates/shared-styles.ts
import { StyleSheet } from '@react-pdf/renderer';

export const baseStyles = StyleSheet.create({
  page: {
    paddingTop: '20mm',
    paddingBottom: '20mm',
    paddingLeft: '20mm',
    paddingRight: '20mm',
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  bulletDot: {
    width: 10,
    fontSize: 10,
  },
});
```

### 2.2 Template: `ats-single`

This is the simplest template — single column, serif font.

**HTML CSS → React PDF mapping:**

| HTML/CSS | React PDF |
|----------|-----------|
| `body { font-family: 'Georgia' }` | `<Page style={{ fontFamily: 'Times-Roman' }}>` |
| `text-align: center` | `<Text style={{ textAlign: 'center' }}>` |
| `border-bottom: 2px solid #000` | `<View style={{ borderBottomWidth: 2, borderBottomColor: '#000' }}>` |
| `display: flex; justify-content: space-between` | `<View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>` |
| `<ul><li>• text</li></ul>` | `<View><Text>• text</Text></View>` |
| `font-size: 24px` | `fontSize: 24` (interpreted as points) |

### 2.3 Template: `modern-two-col`

**Challenge:** Uses CSS Grid (`grid-template-columns: 1fr 2fr`). React PDF doesn't support CSS Grid.

**Solution:** Convert to Flexbox with percentage widths.

```tsx
// CSS Grid:    grid-template-columns: 1fr 2fr
// React PDF:   flexDirection: 'row', sidebar: width: '33%', main: width: '67%'

<View style={{ flexDirection: 'row' }}>
  <View style={{ width: '33%', backgroundColor: '#f5f5f5', padding: 15 }}>
    {/* Sidebar: name, contact, skills */}
  </View>
  <View style={{ width: '67%', padding: 15 }}>
    {/* Main: experience, education */}
  </View>
</View>
```

### 2.4 Template: `compact-pro`

**Challenge:** Also uses CSS Grid (`grid-template-columns: 80px 1fr`).

**Solution:** Flexbox with fixed-width date column.

```tsx
// CSS Grid:    grid-template-columns: 80px 1fr
// React PDF:   flexDirection: 'row', date: width: 80, content: flex: 1

<View style={{ flexDirection: 'row' }}>
  <View style={{ width: 80 }}>
    <Text style={{ textAlign: 'right', fontSize: 9 }}>Jan 2023 – Present</Text>
  </View>
  <View style={{ flex: 1 }}>
    <Text style={{ fontWeight: 'bold' }}>Software Engineer</Text>
  </View>
</View>
```

### 2.5 Template Registry

```tsx
// src/modules/export/templates/template-registry.ts
import { ATSSingleTemplate } from './ats-single';
import { ModernTwoColTemplate } from './modern-two-col';
import { CompactProTemplate } from './compact-pro';
import type { ResumeContent } from '@/types/resume';

export const templateRegistry: Record<string, React.FC<{ content: ResumeContent }>> = {
  'ats-single': ATSSingleTemplate,
  'modern-two-col': ModernTwoColTemplate,
  'compact-pro': CompactProTemplate,
};
```

---

## Phase 3: Rewrite `export.service.ts` (1 day)

### Current (Playwright)

```tsx
import { chromium } from "playwright";

let browser: any = null;

async function getBrowser() {
  if (!browser) { browser = await chromium.launch({ headless: true }); }
  return browser;
}

export async function exportToPDF(versionId, userId): Promise<ArrayBuffer> {
  const version = await prisma.resumeVersion.findFirst({ ... });
  const html = generateResumeHTML(content, version.templateId);
  const browser = await getBrowser();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle" });
  const pdf = await page.pdf({ format: "A4", margins... });
  await page.close();
  return pdf;
}
```

### After (`@react-pdf/renderer`)

```tsx
import { pdf } from '@react-pdf/renderer';
import { templateRegistry } from './templates/template-registry';
import React from 'react';

// No browser, no singleton, no cleanup needed

export async function exportToPDF(versionId: string, userId: string): Promise<ArrayBuffer> {
  const version = await prisma.resumeVersion.findFirst({ ... });
  const content = version.content as unknown as ResumeContent;

  const TemplateComponent = templateRegistry[version.templateId] || templateRegistry['ats-single'];
  const element = React.createElement(TemplateComponent, { content });

  const blob = await pdf(element).toBuffer();
  return blob.buffer;
}
```

**Key differences:**
- No `chromium` import
- No browser lifecycle management
- No `getBrowser()` singleton
- No `page.close()` cleanup
- Pure function: data in → PDF buffer out
- ~5ms execution vs ~2000ms with Playwright

---

## Phase 4: Update Preview Strategy (1 day)

### What changes

The **preview API** (`/api/preview`) will continue to use `generateResumeHTML()` for the iframe preview. This function stays as-is — it doesn't use Playwright.

### What stays the same

| Component | Changes? | Notes |
|-----------|----------|-------|
| Preview API (`/api/preview`) | ❌ No change | Uses `generateResumeHTML()`, no Playwright |
| Preview iframe | ❌ No change | Loads HTML from preview API |
| Export API (`/api/export`) | ✅ Rewrite | Playwright → `@react-pdf/renderer` |
| `generateResumeHTML()` | ✅ Keep | Still used by preview. May keep or eventually remove |

### Preview Accuracy Note

> [!WARNING]
> After migration, the preview (HTML in iframe) and the actual PDF (`@react-pdf/renderer`) will be rendered by **different engines**. This means minor differences in:
> - Font metrics (ascent/descent/kerning)
> - Line breaking (different wrapping algorithms)
> - Spacing (CSS pixels vs PDF points)
>
> **Acceptable tradeoff:** The preview is for editing feedback, the PDF is the final output. 95%+ visual match is expected.

### Optional: Replace iframe with `<PDFViewer>` (Future Enhancement)

If pixel-perfect preview is needed later, `@react-pdf/renderer` provides a `<PDFViewer>` component that renders the actual PDF in an iframe:

```tsx
import { PDFViewer } from '@react-pdf/renderer';

<PDFViewer width="100%" height="100%">
  <ATSSingleTemplate content={content} />
</PDFViewer>
```

⚠️ This is heavier — it regenerates the PDF on every content change. Only consider this if users report preview/PDF differences.

---

## Phase 5: Cleanup & Testing (1 day)

### Files to Delete/Modify

| Action | File |
|--------|------|
| ✅ Delete | `getBrowser()` function in `export.service.ts` |
| ✅ Delete | `let browser: any = null;` global |
| ✅ Delete | `import { chromium } from "playwright"` |
| ✅ Modify | `next.config.ts` — remove `serverExternalPackages` |
| ✅ Run | `pnpm remove playwright @playwright/test` |
| ✅ Keep | `generateResumeHTML()` — still used by preview API |
| ⚠️ Update | Docs referencing Playwright (12+ files) |

### Testing Checklist

- [ ] `ats-single` template: header, sections, bullets, page breaks
- [ ] `modern-two-col` template: sidebar/main split, skills in sidebar
- [ ] `compact-pro` template: date grid, compact spacing
- [ ] Multi-page resume (verify auto page breaks)
- [ ] Empty sections (graceful handling)
- [ ] All `ResumeContent` item types: experience, education, skills, projects, certifications, custom
- [ ] Font rendering: bold, italic, sizes
- [ ] Links: clickable in PDF
- [ ] File size: under 200KB for a typical 1-page resume
- [ ] Performance: under 500ms generation time
- [ ] Preview still works (iframe + `/api/preview`)

### Deployment Verification

```bash
# Verify no Playwright in bundle
pnpm build
# Check: no "playwright" in .next/server/
grep -r "playwright" .next/server/ --include="*.js" | head -5
# Should return nothing
```

---

## Summary

| Metric | Playwright (Current) | @react-pdf/renderer (After) |
|--------|---------------------|----------------------------|
| Bundle size | ~300MB (Chromium) | ~2MB |
| Cold start | 3–10s | <100ms |
| PDF generation | ~2000ms | ~50ms |
| Memory peak | 500MB–1GB | ~50MB |
| Free tier compatible | ❌ | ✅ |
| CSS Grid support | ✅ | ❌ (use Flexbox) |
| Searchable text | ✅ | ✅ |
| Server-side | ✅ | ✅ |
