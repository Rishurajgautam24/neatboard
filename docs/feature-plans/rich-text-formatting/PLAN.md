# Plan: Rich Text Formatting in Editor

## 1. Context & Goal
**Goal:** Enable users to apply basic formatting (Bold, Italic) to resume content (bullets, summaries) to emphasize skills and impact.
**Current State:**
- Data stored as plain strings in JSON.
- Editor uses standard `<texarea>` and `<input>`.
- PDF rendered via `@react-pdf/renderer` (no HTML support).

**Objective:**
1.  Allow users to format text in the Editor.
2.  Render formatted text correctly in the PDF.

## 2. Technical Strategy: Markdown
We will use **Markdown** syntax for storage and rendering.
- **Storage:** `**bold**`, `*italic*`. Compatible with existing JSON schema (string).
- **Editor:** A "Rich Text" input that inserts markdown syntax when toolbar buttons are clicked.
- **PDF:** A custom `<MarkdownText>` component that parses the string and renders styled `<Text>` nodes.

## 3. Implementation Details

### 3.1. Utility: Markdown Parser (`src/lib/parse-markdown.ts`)
A simple parser that splits text by `**` and `*`.
```typescript
interface TextPart {
  text: string;
  bold?: boolean;
  italic?: boolean;
}
export function parseMarkdown(text: string): TextPart[] { ... }
```

### 3.2. PDF Component: Markdown Renderer (`src/components/pdf/renderer/markdown-text.tsx`)
A component compatible with `@react-pdf/renderer`.
```typescript
// Uses standard View/Text from @react-pdf/renderer
export function MarkdownText({ children, style }: { children: string, style?: any }) {
  const parts = parseMarkdown(children);
  return (
    <Text style={style}>
      {parts.map((part, i) => (
        <Text key={i} style={{ fontWeight: part.bold ? 'bold' : 'normal', fontStyle: part.italic ? 'italic' : 'normal' }}>
          {part.text}
        </Text>
      ))}
    </Text>
  );
}
```

### 3.3. Editor Component: Rich Text Area (`src/components/ui/rich-textarea.tsx`)
A wrapper around the existing `Textarea` with a floating or fixed toolbar.
- Buttons: **B**, *I*
- Action: Wraps selected text in `**` or `*`.

### 3.4. Integration `ItemEditor` (`src/components/editor/item-editor.tsx`)
Replace `Textarea` with `RichTextArea` for:
- Bullet points
- Summaries
- Descriptions

### 3.5. Template Updates (`src/modules/export/templates/*`)
Update `ModernTwoColTemplate` (and others) to replace `<Text>{item.bullet}</Text>` with `<MarkdownText>{item.bullet}</MarkdownText>`.

## 4. Verification Plan

### Manual Verification
1.  **Editor:**
    - Go to an Experience item.
    - Select text in a bullet point.
    - Click "Bold". Verify `**text**` appears.
    - Type `*italic*` manually.
2.  **Preview (PDF):**
    - Check the Live Preview.
    - Verify the text appears as **Bold** and *Italic* (not `**Bold**`).
3.  **Persistence:**
    - Refresh page. Verify formatting remains.

## 5. Work Breakdown
- [ ] Create `src/lib/parse-markdown.ts`.
- [ ] Create `src/components/pdf/renderer/markdown-text.tsx`.
- [ ] Create `src/components/ui/rich-textarea.tsx`.
- [ ] Update `src/components/editor/item-editor.tsx` (and `BulletEditor`).
- [ ] Update `src/modules/export/templates/modern-two-col.tsx`.
