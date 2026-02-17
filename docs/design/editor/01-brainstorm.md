# 🧠 Brainstorm: Editor Page Visual Overhaul

## Context

The editor is the **core product surface** — users spend 80%+ of their time here. Currently it uses generic blue/gray template styling (rounded corners, shadows, `border-gray-300`, `focus:ring-blue-500`) that contradicts the Swiss Knife design system applied everywhere else.

The editor must feel like a **professional typesetting studio** — precise, focused, and radical. Every pixel must reinforce the "Swiss Brutalist × Editorial" identity.

### Current Problems
- Generic 50/50 split layout (editor left, preview right) — looks like every Notion clone
- White `bg-white` card with `rounded-lg shadow` for every section — cookie-cutter
- Blue pill skill tags (`bg-blue-100 text-blue-800 rounded-full`) — template default
- No visual hierarchy between personal info, sections, and items
- Toolbar is a generic white bar with blue buttons
- Preview panel has `bg-gray-200` — dull, lifeless
- No status bar, no section navigation sidebar, no visual cues for autosave
- Keyword panel overlaps without clear z-index management

---

## Option A: "The Darkroom" — Full Ink Editor

> Flip the editor panel to a **dark bg-ink environment**, like a code editor (VS Code / Figma dark mode).

### Layout
```
┌──────────────────────────────────────────────────────────────────┐
│  ← DASHBOARD    SENIOR PM RESUME v2    ●  SAVED    [EXPORT PDF ↓]│  ← Ink toolbar
├──┬───────────────────────────────────┬───────────────────────────┤
│  │                                   │                           │
│S │  PERSONAL INFO                    │     ┌─────────────┐      │
│E │  ───────────────                  │     │             │      │
│C │  name / email / phone             │     │   A4 PAPER  │      │
│T │                                   │     │   PREVIEW   │      │
│I │  EXPERIENCE                       │     │             │      │
│O │  ───────────────                  │     │   (white on │      │
│N │  • Role @ Company                 │     │    ash bg)  │      │
│S │  • Bullets...                     │     │             │      │
│  │                                   │     └─────────────┘      │
│  │  [+ ADD SECTION]                  │                           │
├──┴───────────────────────────────────┴───────────────────────────┤
│  AUTOSAVED 30S AGO                               SECTION 3/7    │
└──────────────────────────────────────────────────────────────────┘
```

**Description**: Editor panel gets `bg-ink` with light inputs (`text-paper` on dark bg). Ruled-line inputs glow orange on focus against the dark background. Preview stays light (A4 white paper on ash). Creates maximum contrast between "editing mode" and "output preview."

✅ **Pros:**
- Maximum visual distinction between editor and preview
- Feels like a pro tool (Figma, VS Code, Final Cut)
- "The Orange Line" focus indicator glows dramatically on dark bg
- Reduced eye strain for long editing sessions

❌ **Cons:**
- Complex to implement — all editor form inputs need dark-mode variants
- Ruled-line inputs less readable on dark backgrounds
- Breaks the "Paper everywhere" philosophy of the Swiss Knife system
- Resume text colors in editor won't match preview

📊 **Effort:** High

---

## Option B: "The Studio" — Paper with Grid Lines ⭐ RECOMMENDED

> Keep the warm Paper background but add **typographic grid lines**, ruled sections, and strong structural elements — like an actual design studio or typesetting table.

### Layout
```
┌──────────────────────────────────────────────────────────────────┐
│  ← DASHBOARD    SENIOR PM RESUME v2    ●  SAVED    [EXPORT PDF ↓]│  ← Ink toolbar (3px Signal bottom)
├──┬───────────────────────────────────┬───────────────────────────┤
│  │                                   │                           │
│▌ │  PERSONAL INFORMATION ──────────  │     ┌─────────────┐      │  ← Orange accent = active
│  │  FULL NAME                        │     │             │      │
│  │  ─────────────────────            │     │   A4 PAPER  │      │
│  │  EMAIL          │  PHONE          │     │   PREVIEW   │      │
│  │  ───────────────│──────────────   │     │             │      │
│  │                                   │     │  (white on  │      │
│  │  EXPERIENCE ────────────────────  │     │   ink bg)   │      │
│  │  ┌────────────────────────────┐  │     │             │      │
│  │  │ Role ────── │ Company ──── │  │     └─────────────┘      │
│  │  │ Location ── │ Dates ────── │  │                           │
│  │  │ • bullet point...          │  │                           │
│  │  └────────────────────────────┘  │                           │
│  │                                   │                           │
│  │  [+ ADD SECTION]                  │                           │
├──┴───────────────────────────────────┴───────────────────────────┤
│  AUTOSAVED 30S AGO                               SECTION 3/7    │
└──────────────────────────────────────────────────────────────────┘
```

**Description**: Editor keeps the warm `bg-paper` (#FAFAF5). Sections use flat `border-ash` containers with no shadows, no rounded corners. Inputs are **ruled-line style** (bottom border only). Section titles are **uppercase mono labels** with horizontal rules. The preview floats on a dark `bg-ink` background (letterboxed like a light table), making the A4 paper "glow."

✅ **Pros:**
- Consistent with the Swiss Knife design everywhere else
- Ruled-line inputs already built — reuse `input-ruled` and `label-mono`
- Paper-on-ink preview creates beautiful contrast
- Natural visual hierarchy via typography weight alone
- "The Orange Line" focus indicator works perfectly on paper

❌ **Cons:**
- Less dramatic than Option A
- Needs careful spacing to avoid looking "flat"
- Section cards without shadows need strong border treatment

📊 **Effort:** Medium

---

## Option C: "The Split Personality" — Asymmetric Dynamic Panels

> Break the 50/50 split entirely. Use an **asymmetric, resizable layout** where the editor is 60% and the preview is 40%, with a draggable divider. On mobile, use a **tabbed view** that swaps between Edit and Preview.

### Layout (Desktop)
```
┌──────────────────────────────────────────────────────────────────┐
│  ← DASHBOARD    SENIOR PM RESUME v2    ●  SAVED    [EXPORT PDF ↓]│
├──────────────────────────────────────╫───────────────────────────┤
│                                      ║                           │
│         EDITOR (60%)                 ║       PREVIEW (40%)       │
│                                      ║                           │
│    (Everything from Option B)        ╠═══╗   ┌─────────────┐   │
│                                      ║   ║   │   A4 Paper   │   │
│                                      ║ drag  │   Preview    │   │
│                                      ║   ║   │              │   │
│                                      ╠═══╝   └─────────────┘   │
│                                      ║                           │
├──────────────────────────────────────╫───────────────────────────┤
│  AUTOSAVED 30S AGO                               SECTION 3/7    │
└──────────────────────────────────────────────────────────────────┘
```

### Layout (Mobile)
```
┌──────────────────────────┐
│  ← DASHBOARD    [PDF ↓]  │
├──────────────────────────┤
│  [EDIT]  │  [PREVIEW]    │  ← Tab switcher
├──────────────────────────┤
│                          │
│    Full-width content    │
│    based on active tab   │
│                          │
└──────────────────────────┘
```

**Description**: Desktop uses a 60/40 split with a visible drag handle (3px ink divider). The editor gets more space because that's where users spend most time. On mobile (< 768px), a tab bar at the top switches between Edit and Preview views.

✅ **Pros:**
- More practical — editor needs more space than preview
- Resizable divider gives users control
- Mobile-friendly with tab switching
- Asymmetry aligns with the Swiss design philosophy

❌ **Cons:**
- Drag handle implementation adds complexity
- State management for panel sizes
- Need to persist panel size preference (localStorage)

📊 **Effort:** High

---

## 💡 Recommendation

**Option B: "The Studio"** — because it:

1. **Reuses existing design tokens** — `input-ruled`, `label-mono`, `card-accent`, `focus-line` all work natively
2. **Maintains design consistency** — Same Paper + Ink + Signal language as landing/dashboard/auth
3. **Medium effort** — No new dark-mode variants needed, just restyling existing classes
4. **Paper-on-ink preview** is the single most impactful change — makes the resume "pop" like a real document on a layout table
5. **Ink toolbar** with `3px` Signal Orange bottom border creates immediate brand recognition

### Enhancement Additions from Option C
Borrow the **60/40 asymmetric split** from Option C (without the drag handle) and the **mobile tab switcher** for responsive support.

### Final Hybrid Direction
- **Toolbar**: Ink background, 3px Signal Orange bottom border, mono labels
- **Section Nav**: Collapsed ink sidebar (52px icons, expand on hover)
- **Editor Panel**: 60% width, Paper bg, ruled-line inputs, mono labels, flat bordered sections
- **Preview Panel**: 40% width, Ink bg (dark letterbox), white A4 paper sheet floating
- **Status Bar**: Bottom ink bar with mono text (autosave status + section counter)
- **Mobile**: Tab switcher between Edit & Preview modes
