# Plan: Keyword Highlighting in Editor

## 1. Context & Goal
**Goal:** Enable users to highlight keywords in their resume that match a provided Job Description (JD).
**Current State:**
- Backend logic exists in `keyword.service.ts` (normalization, matching).
- Frontend UI `KeywordPanel` exists but only shows a list of matches/missing words.
- Editor state is managed by `editor.store.ts`.
- PDF generation uses `@react-pdf/renderer`.

**Objective:**
1.  Persist keyword analysis results in the global store.
2.  Highlight matched keywords directly in the Resume Preview (PDF).

## 2. User Experience (UX)
1.  User opens "Keywords" panel in the Editor.
2.  User pastes a Job Description and clicks "Analyze".
3.  System calculates matches.
4.  **New:** The Resume Preview updates to show matched keywords with a highlight color (e.g., yellow background).
5.  **New:** A toggle in `KeywordPanel` to "Show Highlights" (on/off) to allow users to view the clean resume without highlights.

## 3. Technical Implementation

### 3.1. Store Updates (`src/store/editor.store.ts`)
Add state to store analysis results and toggle status.
```typescript
interface EditorState {
  // ... existing
  keywordResults: KeywordAnalysisResult | null;
  showHighlights: boolean;
  
  setKeywordResults: (results: KeywordAnalysisResult | null) => void;
  toggleHighlights: (show: boolean) => void;
}
```

### 3.2. Keyword Panel Updates (`src/components/editor/keyword-panel.tsx`)
- Update `handleAnalyze` to call `setKeywordResults` instead of local state.
- Add a "Show Highlights" toggle switch (default: true after analysis).

### 3.3. PDF Rendering Logic (`src/lib/pdf-highlighter.tsx`)
Create a utility component/function to render text with highlights in `@react-pdf/renderer`.
Since `@react-pdf` doesn't support HTML, we must parse string content.

**Logic:**
- Input: `text` (string), `keywords` (string[]).
- Output: React Node (array of `<Text>` elements).
- Strategy:
  - Regex split by keywords (case-insensitive).
  - Map parts: if part matches keyword, render `<Text style={{ backgroundColor: '#yellow' }}>part</Text>`.
  - Else render `part`.

### 3.4. Template Integration (`src/modules/export/templates/*`)
- Modify `ModernTwoColTemplate` (and potentially others) to use the highlighter utility.
- Pass `showHighlights` and `matchedKeywords` to the template.
- Wrap text fields (Summary, Bullets, Skills) with the highlighter utility.

**Note:** We will start with `ModernTwoColTemplate` as the proof of concept.

## 4. Work Breakdown

### Phase 1: Store & Logic
- [ ] Update `editor.store.ts` with `keywordResults` and `showHighlights`.
- [ ] Update `KeywordPanel` to write to store.

### Phase 2: Highlighting Utility
- [ ] Create `src/components/pdf/renderer/highlight-text.tsx` (reusable for PDF).
- [ ] Implement case-insensitive matching and splitting.

### Phase 3: Template Integration
- [ ] Update `PreviewPanel` to pass keyword state to `api/preview` (or handle it via store if client-side).
    *   *Correction:* `PreviewPanel` fetches `api/preview` which generates PDF on server?
    *   Wait, `PreviewPanel` calls `/api/preview`. This is a Next.js Route Handler.
    *   The Route Handler imports the template and renders it to a stream.
    *   **Crucial:** We need to pass the `keywordResults` to the API endpoint so the server can render the highlights.

### Revised Phase 3: API & Rendering
- [ ] Update `PreviewPanel` `fetchPreview` to include `keywordResults` and `showHighlights` in the body.
- [ ] Update `/api/preview/route.ts` to accept these params.
- [ ] Update `resume.service.ts` or template renderer to accept these params.
- [ ] Update `ModernTwoColTemplate` to use the `HighlightText` utility.

## 5. Verification Plan

### Manual Verification
1.  Open Editor.
2.  Open Keyword Panel.
3.  Paste JD containing "React", "TypeScript".
4.  Resume Summary: "Experienced React developer..."
5.  Click Analyze.
6.  Verify "React" is highlighted in the Preview.
7.  Toggle "Show Highlights" off.
8.  Verify highlights disappear.
