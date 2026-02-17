# 🧠 Brainstorm: Playwright → Serverless PDF Migration

## Context

EasyResume currently uses **Playwright** (headless Chromium) for PDF generation. The pipeline:

```
ResumeContent → generateResumeHTML() → Playwright page.setContent() → page.pdf() → ArrayBuffer
```

**Why migrate?** Playwright requires a full Chromium binary (~300MB), making it impossible to deploy on free tiers of Vercel, Netlify, Cloudflare Workers, or Railway's free plan. It also causes:
- 3–10s cold starts on serverless
- Memory spikes (500MB–1GB+)
- Complex Docker setup with `npx playwright install chromium --with-deps`

**Goal:** Remove Playwright entirely, achieve the same A4 PDF output, and deploy on **any free tier**.

---

## Current Dependency Map

| File | Playwright Usage |
|------|-----------------|
| [export.service.ts](file:///Users/rishu/Desktop/demo/easyresume_temp/src/modules/export/export.service.ts) | `import { chromium }`, singleton browser, `page.pdf()` |
| [route.ts (export)](file:///Users/rishu/Desktop/demo/easyresume_temp/src/app/api/export/%5BversionId%5D/route.ts) | Calls `exportToPDF()` |
| [route.ts (preview)](file:///Users/rishu/Desktop/demo/easyresume_temp/src/app/api/preview/route.ts) | Uses `generateResumeHTML()` — **no Playwright** |
| [package.json](file:///Users/rishu/Desktop/demo/easyresume_temp/package.json) | `playwright: ^1.58.2`, `@playwright/test: ^1.58.2` |
| [next.config.ts](file:///Users/rishu/Desktop/demo/easyresume_temp/next.config.ts) | `serverExternalPackages: ['playwright']` |

> [!IMPORTANT]
> The **preview API** only calls `generateResumeHTML()` — it does NOT use Playwright. So the preview iframe will continue to work regardless of which option we choose.

---

## Option A: `@react-pdf/renderer` (React Components → PDF)

**Concept:** Rewrite resume templates as React PDF components using `@react-pdf/renderer`. The library renders React components directly into PDF — no browser needed.

```
ResumeContent → <ResumeDocument /> → pdf().toBuffer() → ArrayBuffer
```

### How It Works

```tsx
import { Document, Page, View, Text, StyleSheet, pdf } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: '20mm', fontFamily: 'Times-Roman', fontSize: 11 },
  header: { textAlign: 'center', borderBottom: '2pt solid #000', paddingBottom: 15, marginBottom: 20 },
  name: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', borderBottom: '1pt solid #666' },
});

const ATSSingleTemplate = ({ content }: { content: ResumeContent }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{content.personal.name}</Text>
        <Text>{content.personal.email} | {content.personal.phone}</Text>
      </View>
      {content.sections.filter(s => s.visible).map(section => (
        <View key={section.id}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {/* ... items */}
        </View>
      ))}
    </Page>
  </Document>
);

// Server-side generation
const blob = await pdf(<ATSSingleTemplate content={data} />).toBuffer();
```

### Template Migration Mapping

| Current (HTML/CSS) | React PDF Equivalent |
|----|----|
| `display: flex` | Built-in Flexbox (default) |
| `display: grid` (`modern-two-col`) | ❌ No CSS Grid → use nested `<View flexDirection="row">` |
| `font-family: Georgia` | Register font via `Font.register()` or use `Times-Roman` |
| `border-bottom: 2px solid` | `borderBottom: '2pt solid #000'` |
| `font-size: 11px` | `fontSize: 11` (points, not pixels) |
| `<ul><li>` | `<View>` + `<Text>• bullet text</Text>` |
| Page breaks | Automatic via wrapping engine, or `break` prop |

✅ **Pros:**
- **Zero binary dependencies** — pure JavaScript, ~2MB bundle
- **Works everywhere** — Vercel, Netlify, Cloudflare, Railway free tier
- **Instant cold starts** — no browser to launch
- **React-native API** — familiar component model
- **Built-in A4 pages** — `<Page size="A4">` with auto page breaks
- **Server-side & client-side** — can generate on API routes or in browser
- **Searchable text** — real text in PDF, not rasterized images

❌ **Cons:**
- **Full template rewrite** — must convert all 3 templates from HTML/CSS to React PDF components (~400 lines of `generateResumeHTML` to rewrite)
- **No CSS Grid** — `modern-two-col` template uses `grid-template-columns: 1fr 2fr`, must restructure to Flexbox
- **Font registration** — needs `Font.register()` for custom fonts (Georgia, Helvetica); built-in fonts are limited
- **Styling differences** — CSS subset, not identical to browser rendering. Units are points, not pixels. Some CSS properties unsupported
- **Preview divergence risk** — Preview uses iframe + HTML; PDF uses React components. They may render slightly differently

📊 **Effort:** Medium (3–4 days)
- Day 1: Setup + `ats-single` template
- Day 2: `modern-two-col` (grid → flex conversion) + `compact-pro`
- Day 3: Preview sync strategy (render React PDF in browser via `<PDFViewer>`)
- Day 4: Testing, font registration, edge cases

---

## Option B: `jsPDF` + Manual Layout (Programmatic)

**Concept:** Use jsPDF to programmatically draw text, lines, and rectangles onto a PDF canvas. No HTML rendering at all.

```
ResumeContent → jsPDF.text() / .line() / .rect() → PDF blob
```

### How It Works

```tsx
import jsPDF from 'jspdf';

function generatePDF(content: ResumeContent): ArrayBuffer {
  const doc = new jsPDF({ format: 'a4', unit: 'mm' });
  let y = 20; // vertical cursor

  // Header
  doc.setFont('times', 'bold');
  doc.setFontSize(24);
  doc.text(content.personal.name, 105, y, { align: 'center' });
  y += 10;

  // Horizontal rule
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 8;

  // Sections
  for (const section of content.sections.filter(s => s.visible)) {
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.text(section.title, 20, y);
    y += 6;
    // ... items with manual y-tracking and page break logic
  }

  return doc.output('arraybuffer');
}
```

✅ **Pros:**
- **Tiny bundle** — ~300KB, no dependencies
- **Works everywhere** — pure JS, serverless-compatible
- **No template rewrite in React** — just imperatively draw
- **Pixel-perfect control** — you set exact coordinates

❌ **Cons:**
- **Extremely tedious** — manual X/Y positioning for every element
- **No automatic page breaks** — must track Y position and create new pages manually
- **No text wrapping** — must calculate line widths, split text manually
- **Painful multi-column layouts** — `modern-two-col` would require manual column math
- **Hard to maintain** — adding a new template means writing hundreds of lines of positioning code
- **No rich text** — bold/italic within a single line requires multiple `doc.text()` calls
- **Preview completely detached** — no relationship between jsPDF drawing code and HTML preview

📊 **Effort:** High (5–7 days)
- Significantly more code per template
- Manual page-break tracking adds complexity
- Every new template is a major effort

---

## Option C: Client-Side `html2pdf.js` (HTML → Canvas → PDF)

**Concept:** Render the existing HTML in the browser using `html2canvas`, then convert the canvas to PDF with jsPDF. Runs entirely client-side.

```
generateResumeHTML() → hidden div → html2canvas → jsPDF → PDF download
```

### How It Works

```tsx
import html2pdf from 'html2pdf.js';

async function downloadPDF(content: ResumeContent, templateId: string) {
  const html = generateResumeHTML(content, templateId);

  // Create hidden container
  const container = document.createElement('div');
  container.innerHTML = html;
  container.style.cssText = 'width:210mm;position:absolute;left:-9999px;';
  document.body.appendChild(container);

  await html2pdf().set({
    margin: 20,
    filename: 'resume.pdf',
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4' },
  }).from(container).save();

  document.body.removeChild(container);
}
```

✅ **Pros:**
- **Zero template rewrite** — reuses `generateResumeHTML()` as-is
- **No server needed** — runs entirely in user's browser
- **Preview = PDF source** — same HTML used for both
- **Fastest migration** — ~1 day to implement
- **Free deployment** — no server-side PDF generation at all

❌ **Cons:**
- **Client-side only** — cannot generate PDFs in API routes/cron jobs/webhooks
- **Rasterized text** — `html2canvas` takes a screenshot → text is NOT searchable/selectable in the PDF
- **Quality concerns** — rendering depends on user's browser, fonts, and DPI
- **Page breaks are fragile** — `html2canvas` captures a single image, multi-page resumes need manual splitting
- **Large file sizes** — rasterized PDFs are 5–10x larger than vector PDFs
- **No server-side export** — e.g. "email resume as PDF" feature would be impossible

📊 **Effort:** Low (1 day)
- Swap export API for client-side download
- Remove Playwright dependency

---

## 💡 Recommendation

**Option A: `@react-pdf/renderer`** — because it's the only option that gives you:

| Requirement | Option A | Option B | Option C |
|-------------|----------|----------|----------|
| Free tier deployment | ✅ | ✅ | ✅ |
| Searchable PDF text | ✅ | ✅ | ❌ rasterized |
| Server-side generation | ✅ | ✅ | ❌ client only |
| Automatic page breaks | ✅ | ❌ manual | ❌ fragile |
| Maintainable templates | ✅ React | ❌ coordinates | ✅ HTML |
| Small file size | ✅ vector | ✅ vector | ❌ rasterized |
| Quality consistency | ✅ deterministic | ✅ deterministic | ❌ browser-dependent |
| Preview sync | ⚠️ needs strategy | ❌ impossible | ✅ same HTML |

### Preview Sync Strategy

The biggest challenge with Option A is keeping the editor preview and PDF output in sync. Two approaches:

**Approach 1: Replace iframe with `<PDFViewer>` / `<BlobProvider>`**
- Use `@react-pdf/renderer`'s `<PDFViewer>` component as the preview
- Preview IS the PDF — pixel-perfect by definition
- Heavier renders (PDF generation on every keystroke)

**Approach 2: Keep iframe preview + accept minor differences**
- Keep the HTML preview for fast editing feedback
- Accept that HTML preview ≈ PDF output (95% match, minor font/spacing differences)
- PDF is generated only on explicit "Download PDF" action

> [!TIP]
> **Recommended: Approach 2** for dev speed. The HTML preview is already fast and responsive. Minor differences between HTML and React PDF output are acceptable — users care about the final PDF, not pixel-matching the preview mid-edit.

### Migration Priority

```
1. Install @react-pdf/renderer
2. Create React PDF template components (ats-single → modern-two-col → compact-pro)
3. Rewrite exportToPDF() to use pdf().toBuffer() instead of Playwright
4. Remove Playwright: uninstall, clean next.config.ts, delete getBrowser()
5. Update preview API (keep generateResumeHTML for preview, use React PDF for export)
6. Test all templates, page breaks, fonts
```

**What direction would you like to explore?**
