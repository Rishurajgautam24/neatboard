# 02 — Components & Patterns

> Every component is a **precision tool**, not a decoration.

---

## 1. Buttons

### Primary "Signal" Button

The main call-to-action. Impossible to miss.

```
┌──────────────────────┐
│  GET STARTED FREE →  │   ← Ink background, white text, 2px radius
└──────────────────────┘
```

| Property | Value |
|----------|-------|
| Background | `var(--ink)` |
| Text | `#FFFFFF`, `font-weight: 600`, `text-transform: uppercase`, `letter-spacing: 0.05em` |
| Padding | `14px 28px` |
| Border | `none` |
| Radius | `2px` |
| Hover | Background → `var(--signal)`, transform `translateY(-1px)`, transition `200ms` |
| Active | `translateY(0)`, `brightness(0.9)` |
| Focus | `outline: 3px solid var(--signal)`, `outline-offset: 2px` |

### Secondary "Wire" Button

For secondary actions (Cancel, Back, Clone).

| Property | Value |
|----------|-------|
| Background | `transparent` |
| Text | `var(--ink)`, `font-weight: 500` |
| Border | `1px solid var(--ink)` |
| Radius | `2px` |
| Hover | Background → `var(--ink)`, text → `#FFF` |

### Ghost "Text" Button

Tertiary actions (links that look like buttons).

| Property | Value |
|----------|-------|
| Background | `transparent` |
| Text | `var(--graphite)`, `font-weight: 500` |
| Border | `none` |
| Hover | Text → `var(--ink)`, underline appears (left-to-right animation) |

---

## 2. Cards

### Resume Card (Dashboard)

**Not a rounded shadow-box.** A bordered flat panel with a left accent.

```
┌─────────────────────────────────────────┐
│ ▌ PRODUCT MANAGER RESUME               │
│ ▌                                       │
│ ▌ 3 versions · Last edit 2h ago        │
│ ▌ ████████░░░░ 72% keyword match       │
│ ▌                                       │
│ ▌ [Edit]  [Clone]  [Export ↓]          │
└─────────────────────────────────────────┘
```

| Property | Value |
|----------|-------|
| Background | `var(--paper)` |
| Border | `1px solid var(--ash)` |
| Radius | `0px` |
| Left accent | `3px solid var(--signal)` (only on hover — slides in from bottom) |
| Padding | `24px` |
| Title | `h3`, `font-weight: 600` |
| Metadata | `mono`, `13px`, `uppercase`, `var(--graphite)`, `letter-spacing: 0.03em` |
| Hover | Left accent appears + entire card shifts `translateX(4px)` |

### Stat Card

For dashboard stats ("Total Resumes", "Versions").

```
┌────────────────┐
│ TOTAL RESUMES  │  ← Uppercase mono label
│ 12             │  ← Display-size number
└────────────────┘
```

| Property | Value |
|----------|-------|
| Numbers | `Space Grotesk`, `48px`, `font-weight: 700` |
| Label | `IBM Plex Mono`, `12px`, `uppercase`, `tracked` |
| Border | `1px solid var(--ash)`, bottom only |
| Background | `transparent` |

---

## 3. Inputs

### "Ruled" Input

Inputs look like lines on ruled paper. **No box. Just a bottom border.**

```
FULL NAME                    ← Uppercase mono label
John Doe                     ← Body text value
─────────────────────────    ← 1px bottom border
```

| Property | Value |
|----------|-------|
| Label | `12px`, `uppercase`, `tracked`, `var(--graphite)`, `IBM Plex Mono` |
| Input bg | `transparent` |
| Border | `none` on top/sides, `1px solid var(--ash)` bottom |
| Focus | Bottom border → `2px solid var(--signal)`, expands from center |
| Text | `16px`, `IBM Plex Sans`, `var(--ink)` |
| Padding | `12px 0` |
| Error | Bottom border → `var(--danger)`, error text in `var(--danger)` below |

### Textarea (for Summary/Description)

Same ruled style but with visible line-height guides and a character count in the bottom-right corner (`mono`, `12px`).

### Select / Dropdown

Styled native select with a custom chevron icon (Lucide `ChevronDown`). Same bottom-border-only treatment.

---

## 4. Navigation

### Top Bar (Dashboard)

**Not a white bar with a logo.** A **black strip** across the top.

```
┌────────────────────────────────────────────────────────────────┐
│  EASYRESUME                              john@mail.co · [OUT]  │
└────────────────────────────────────────────────────────────────┘
  ← Ink background, white uppercase tracked text, full width
```

| Property | Value |
|----------|-------|
| Background | `var(--ink)` |
| Height | `56px` |
| Text | White, `13px`, `IBM Plex Mono`, `uppercase`, `letter-spacing: 0.08em` |
| Logo | `Space Grotesk`, `18px`, `font-weight: 700`, white |
| Links hover | Underline appears (animated) |

### Editor Sidebar

Collapsed: `52px` width, icon-only.
Expanded: `240px`, icon + uppercase labels.

| Property | Value |
|----------|-------|
| Background | `var(--ink)` |
| Text | White, `12px`, `uppercase`, `mono` |
| Active item | `3px left border in var(--signal)` + `bg rgba(255,255,255,0.05)` |
| Hover | Same as active but without the signal border |

---

## 5. Modals & Overlays

### Modal

```
╔═══════════════════════════════════╗
║  CREATE NEW RESUME                ║  ← Uppercase mono title
║                                   ║
║  Resume Title                     ║
║  ─────────────────                ║
║                                   ║
║  Template                         ║
║  ─────────────────                ║
║                                   ║
║  [CANCEL]           [CREATE →]    ║
╚═══════════════════════════════════╝
```

| Property | Value |
|----------|-------|
| Overlay | `rgba(10, 10, 10, 0.7)` — dense, dark, no blur |
| Background | `var(--paper)` |
| Border | `1px solid var(--ash)` |
| Radius | `4px` |
| Max-width | `480px` |
| Padding | `32px` |
| Animation | Scale from `0.95` + fade in, `200ms ease-out` |

---

## 6. Feedback

### Toast Notifications

**Thin horizontal strips** that slide in from the top.

| Type | Left border | Text |
|------|------------|------|
| Success | `3px solid var(--success)` | "Resume saved." |
| Error | `3px solid var(--danger)` | "Export failed. Try again." |
| Info | `3px solid var(--info)` | "Auto-saved 30s ago." |

| Property | Value |
|----------|-------|
| Background | `var(--paper)` |
| Border | `1px solid var(--ash)` |
| Text | `14px`, `IBM Plex Sans` |
| Animation | Slide down from top + fade, `300ms spring` |
| Auto-dismiss | 4s |

### Progress Bar (Keyword Match)

A thin horizontal bar (4px height) that fills with `var(--signal)`.
Below it, the percentage in `mono 13px uppercase` format: `MATCH: 72%`.

### Loading Skeleton

**No shimmer gradient.** Instead, a subtle **opacity pulse** (0.3 → 0.6) on `var(--ash)` blocks.
