# 02 — Editor Visual Changes: The Studio

> The editor is the product's core surface. It must feel like a **professional typesetting studio** — precise, focused, editorial.

---

## Overall Layout Topology

```
┌──────────────────────────────────────────────────────────────────────────┐
│  ← DASHBOARD      SENIOR PM RESUME v2     ● SAVED     [PDF ↓]          │  ← INK TOOLBAR
│ ═════════════════════════════════════════════════════════════════════════│  ← 3px Signal Orange line
├──┬────────────────────────────────────────┬──────────────────────────────┤
│  │                                        │                              │
│N │  PERSONAL INFORMATION ────────────     │                              │
│A │  FULL NAME                             │       ┌──────────────┐      │
│V │  ─────────────────────                 │       │              │      │
│  │  EMAIL           │  PHONE              │       │    A4 PAPER  │      │
│  │  ────────────────│───────────          │       │    PREVIEW   │      │
│  │                                        │       │              │      │
│  │  EXPERIENCE ──────────────────────     │       │  (white on   │      │
│  │  ┌──────────────────────────────┐     │       │   ink bg)    │      │
│  │  │ ROLE ────────── COMPANY ──── │     │       │              │      │
│  │  │ LOCATION ────── DATES ────── │     │       └──────────────┘      │
│  │  │ • bullet point...            │     │                              │
│  │  │ [× REMOVE]                   │     │                              │
│  │  └──────────────────────────────┘     │                              │
│  │                                        │                              │
│  │  ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌   │                              │
│  │  [+ ADD SECTION]                       │                              │
├──┴────────────────────────────────────────┴──────────────────────────────┤
│  AUTOSAVED 30S AGO                                       SECTION 3/7    │  ← INK STATUS BAR
└──────────────────────────────────────────────────────────────────────────┘
```

### Layout Dimensions

| Zone | Width | Background | Key Details |
|------|-------|------------|-------------|
| **Nav Sidebar** | 52px collapsed, 200px expanded | `bg-ink` | White icons, expand on hover |
| **Editor Panel** | `flex: 3` (~60%) | `bg-paper` | Ruled inputs, flat bordered sections |
| **Preview Panel** | `flex: 2` (~40%) | `bg-ink` | White A4 paper floats on dark bg |
| **Toolbar** | 100% × 56px | `bg-ink` | 3px `bg-signal` bottom border |
| **Status Bar** | 100% × 32px | `bg-ink` | Mono text, uppercase |

### Mobile Layout (< 1024px)

```
┌──────────────────────────┐
│  ← BACK         [PDF ↓]  │  ← Compact toolbar
├──────────────────────────┤
│  [EDIT]    │  [PREVIEW]   │  ← Tab bar (sticky, ink bg)
├──────────────────────────┤
│                          │
│    Full-width content    │
│    (edit OR preview)     │
│                          │
├──────────────────────────┤
│  SAVED · SECTION 3/7    │  ← Status bar
└──────────────────────────┘
```

---

## Color Mapping (From/To)

| Current (Template) | New (Swiss Knife) | Usage |
|---------------------|-------------------|-------|
| `bg-white` | `bg-paper` (#FAFAF5) | Editor panel base |
| `bg-gray-50` | `bg-paper` | Item backgrounds |
| `bg-gray-200` | `bg-ink` (#0A0A0A) | Preview panel bg |
| `border-gray-300` | `border-ash` (#E8E5E0) | All borders |
| `text-gray-500` | `text-graphite` (#3D3D3D) | Secondary text |
| `text-gray-700` | `text-ink` (#0A0A0A) | Labels |
| `text-gray-900` | `text-ink` | Primary text |
| `bg-blue-600` | `bg-ink` | Primary buttons |
| `hover:bg-blue-700` | `hover:bg-signal` | Button hover |
| `focus:ring-blue-500` | `border-b-signal` | Focus indicators |
| `bg-blue-100 text-blue-800` | `bg-ash text-ink` | Skill tags |
| `bg-red-50 text-red-600` | `border-l-danger text-danger` | Error states |
| `bg-green-100 text-green-800` | `bg-ash text-ink` | Tech stack tags |
| `text-blue-600` | `text-signal` | Action links |
| `text-red-600` | `text-danger` | Destructive actions |
| `rounded-lg shadow` | `border border-ash` | Section containers |
| `rounded-md` | `rounded-[2px]` | Buttons/inputs |
| `rounded-full` | `rounded-[2px]` | Tags/pills |

---

## Z-Index Scale (Mandatory)

| Layer | z-index | Elements |
|-------|---------|----------|
| **Base** | `z-0` | Editor content, sections |
| **Sticky Headers** | `z-10` | Section title headers (sticky) |
| **Toolbar** | `z-20` | Top toolbar |
| **Dropdowns** | `z-30` | Template selector, section picker, context menus |
| **Keyword Panel** | `z-20` | Side panel (same as toolbar layer) |
| **Status Bar** | `z-20` | Bottom status bar |
| **Modals** | `z-50` | Any overlay/modal |

---

## Transition/Animation Spec

| Element | Trigger | Animation | Duration |
|---------|---------|-----------|----------|
| Section card | Hover | `translateX(4px)` + orange left accent | `250ms ease-out` |
| Ruled input | Focus | Orange bottom border expands center→out | `200ms ease-out` |
| Skill/Tech tag | Hover | `border-color: var(--signal)` | `150ms` |
| Add Section button | Hover | `border-color: var(--signal)` + `text-signal` | `200ms` |
| Toolbar save indicator | State change | Fade in/out | `300ms` |
| Sidebar nav | Hover | `width: 52px → 200px` | `200ms ease-out` |
| Preview paper | Page load | `scale(0.98) → scale(1)` + fade-in | `400ms spring` |
| Section remove (×) | Click | `opacity: 1 → 0` + `height → 0` | `300ms ease-out` |
| Status bar text | Change | Crossfade | `200ms` |

### Reduced Motion
All animations respect `prefers-reduced-motion: reduce` — instantly apply final state without transition.

---

## Keyboard Navigation

| Key | Action | Context |
|-----|--------|---------|
| `Ctrl/Cmd + S` | Force save | Global editor |
| `Ctrl/Cmd + E` | Toggle Edit/Preview | Mobile only |
| `Escape` | Close dropdown/modal | When open |
| `Tab` | Next field | Within sections |
| `Shift + Tab` | Previous field | Within sections |
| `Ctrl/Cmd + Shift + K` | Toggle keyword panel | Global editor |

---

## Accessibility Checklist

- [ ] All inputs have visible `<label>` elements (not just placeholders)
- [ ] Focus ring uses `border-b-signal` (3px, visible on Paper bg)
- [ ] Error messages use `role="alert"` + `aria-live="polite"`
- [ ] Tab order matches visual order (top→bottom, left→right)
- [ ] All icon-only buttons have `aria-label`
- [ ] Skip-to-main-content link at top of editor
- [ ] Color is not the only indicator (save status uses text + icon)
