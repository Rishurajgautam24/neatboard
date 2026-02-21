# Design System

> "Swiss Knife" Design Identity - Precision, confidence, and intelligence

---

## 1. Design Philosophy

### The Soul

**In one word:** _Precision._

This app is for job seekers who take their career seriously. The design must feel **confident, sharp, and intelligent** - like opening a high-end notebook or using a professional typesetting tool.

### What It IS NOT

- A "fun, playful" app with rounded bubbly cards
- A dark-mode "hacker" tool with neon glows
- A generic SaaS dashboard with blue buttons
- A glassmorphic blurry trendy thing

### What It IS

- An **editorial workspace** - Bloomberg Terminal meets Swiss poster design
- **Ink on paper** - High-contrast, typography-driven, zero noise
- A **craft tool** - Every element has a reason to exist

---

## 2. Color Palette: "Ink & Signal"

No safe blues. No purple. No gradients. **High-contrast flat.**

### Primary Palette

| Role         | Token        | Value     | Usage                                 |
| ------------ | ------------ | --------- | ------------------------------------- |
| **Ink**      | `--ink`      | `#0A0A0A` | Primary text, headings, nav           |
| **Paper**    | `--paper`    | `#FAFAF5` | Page backgrounds (warm off-white)     |
| **Signal**   | `--signal`   | `#FF6B35` | CTAs, active states, focus rings      |
| **Graphite** | `--graphite` | `#3D3D3D` | Secondary text, metadata              |
| **Ash**      | `--ash`      | `#E8E5E0` | Borders, dividers, subtle backgrounds |

### Functional Colors

| Role        | Value     | Usage                     |
| ----------- | --------- | ------------------------- |
| **Success** | `#2D6A4F` | Saved, exported, matched  |
| **Warning** | `#E9C46A` | Missing fields, attention |
| **Danger**  | `#D62828` | Delete, errors            |
| **Info**    | `#457B9D` | Tips, hints               |

### Color Rules

1. **60-30-10**: 60% Paper, 30% Ink, 10% Signal
2. Signal Orange is used **only** for actions - never as background
3. **No gradients** - Flat, solid fills only
4. Dark regions are `#0A0A0A`, never `#000000`

---

## 3. Typography: "Sharp Editorial"

### Font Stack

| Role          | Font          | Weight        | Source       |
| ------------- | ------------- | ------------- | ------------ |
| **Display**   | Space Grotesk | 700           | Google Fonts |
| **Body**      | IBM Plex Sans | 400, 500, 600 | Google Fonts |
| **Data/Mono** | IBM Plex Mono | 400, 500      | Google Fonts |

**Why Space Grotesk?** Geometric, sharp, slightly condensed - feels technical and modern without being cold.

**Why IBM Plex Sans?** Designed for legibility at all sizes. Neutral but has character.

### Type Scale (Desktop)

| Token     | Size     | Weight | Tracking  | Usage                  |
| --------- | -------- | ------ | --------- | ---------------------- |
| `display` | 80-120px | 700    | `-0.03em` | Landing hero only      |
| `h1`      | 40px     | 700    | `-0.02em` | Page titles            |
| `h2`      | 28px     | 600    | `-0.01em` | Section headers        |
| `h3`      | 20px     | 600    | `0em`     | Card titles            |
| `body`    | 16px     | 400    | `0em`     | Paragraphs             |
| `label`   | 13px     | 500    | `0.02em`  | Form labels, uppercase |
| `mono`    | 13px     | 400    | `0em`     | Stats, data, metadata  |

### Typography Rules

1. **Headings are TIGHT** - Letter-spacing is always negative
2. **Labels are UPPERCASE + tracked** - Like Swiss poster caption
3. **Body is generous** - Line-height: 1.6, Max-width: 65ch
4. **Display is MASSIVE** - Hero headings go 80px+ and break across lines

---

## 4. Geometry: Sharp Brutalist

| Element    | Radius | Why                         |
| ---------- | ------ | --------------------------- |
| Buttons    | `2px`  | Sharp = confident           |
| Inputs     | `2px`  | Matches buttons             |
| Cards      | `0px`  | Zero radius, raw edges      |
| Modals     | `4px`  | Slightly softer for overlay |
| Chips/Tags | `2px`  | Consistent with system      |
| Avatars    | `50%`  | Exception: humans are round |

### Geometry Rules

1. **NO `rounded-md` or `rounded-lg`** - Those are template territory
2. Cards have **raw borders** (`1px solid var(--ash)`), never shadows
3. Elevation is communicated through **border weight**, not drop-shadow
4. **White space is the luxury** - Generous padding replaces decoration

---

## 5. Components

### Buttons

#### Primary "Signal" Button

```
┌──────────────────────┐
│  GET STARTED FREE →  │   ← Ink background, white text, 2px radius
└──────────────────────┘
```

| Property   | Value                                                                |
| ---------- | -------------------------------------------------------------------- |
| Background | `var(--ink)`                                                         |
| Text       | `#FFFFFF`, `font-weight: 600`, `uppercase`, `letter-spacing: 0.05em` |
| Padding    | `14px 28px`                                                          |
| Radius     | `2px`                                                                |
| Hover      | Background → `var(--signal)`, `translateY(-1px)`, `200ms`            |
| Focus      | `outline: 3px solid var(--signal)`, `outline-offset: 2px`            |

#### Secondary "Wire" Button

| Property   | Value                                    |
| ---------- | ---------------------------------------- |
| Background | `transparent`                            |
| Text       | `var(--ink)`, `font-weight: 500`         |
| Border     | `1px solid var(--ink)`                   |
| Hover      | Background → `var(--ink)`, text → `#FFF` |

#### Ghost "Text" Button

| Property   | Value                                    |
| ---------- | ---------------------------------------- |
| Background | `transparent`                            |
| Text       | `var(--graphite)`, `font-weight: 500`    |
| Hover      | Text → `var(--ink)`, underline animation |

---

### Cards

#### Resume Card (Dashboard)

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

| Property    | Value                                   |
| ----------- | --------------------------------------- |
| Background  | `var(--paper)`                          |
| Border      | `1px solid var(--ash)`                  |
| Radius      | `0px`                                   |
| Left accent | `3px solid var(--signal)` (on hover)    |
| Padding     | `24px`                                  |
| Hover       | Left accent appears + `translateX(4px)` |

#### Stat Card

```
┌────────────────┐
│ TOTAL RESUMES  │  ← Uppercase mono label
│ 12             │  ← Display-size number
└────────────────┘
```

| Property | Value                               |
| -------- | ----------------------------------- |
| Numbers  | Space Grotesk, `48px`, `700`        |
| Label    | IBM Plex Mono, `12px`, `uppercase`  |
| Border   | `1px solid var(--ash)`, bottom only |

---

### Inputs

#### "Ruled" Input

```
FULL NAME                    ← Uppercase mono label
John Doe                     ← Body text value
─────────────────────────    ← 1px bottom border
```

| Property | Value                                             |
| -------- | ------------------------------------------------- |
| Label    | `12px`, `uppercase`, `tracked`, `var(--graphite)` |
| Input bg | `transparent`                                     |
| Border   | `none` top/sides, `1px solid var(--ash)` bottom   |
| Focus    | Bottom border → `2px solid var(--signal)`         |
| Text     | `16px`, IBM Plex Sans, `var(--ink)`               |
| Error    | Bottom border → `var(--danger)`                   |

---

### Navigation

#### Top Bar (Dashboard)

```
┌────────────────────────────────────────────────────────────────┐
│  EASYRESUME                              john@mail.co · [OUT]  │
└────────────────────────────────────────────────────────────────┘
  ← Ink background, white uppercase tracked text, full width
```

| Property   | Value                                     |
| ---------- | ----------------------------------------- |
| Background | `var(--ink)`                              |
| Height     | `56px`                                    |
| Text       | White, `13px`, IBM Plex Mono, `uppercase` |
| Logo       | Space Grotesk, `18px`, `700`, white       |

#### Editor Sidebar

| Property    | Value                              |
| ----------- | ---------------------------------- |
| Collapsed   | `52px` width, icon-only            |
| Expanded    | `240px`, icon + uppercase labels   |
| Background  | `var(--ink)`                       |
| Active item | `3px left border in var(--signal)` |

---

### Modals

```
╔═══════════════════════════════════╗
║  CREATE NEW RESUME                ║  ← Uppercase mono title
║                                   ║
║  Resume Title                     ║
║  ─────────────────                ║
║                                   ║
║  [CANCEL]           [CREATE →]    ║
╚═══════════════════════════════════╝
```

| Property   | Value                                 |
| ---------- | ------------------------------------- |
| Overlay    | `rgba(10, 10, 10, 0.7)` - dense, dark |
| Background | `var(--paper)`                        |
| Border     | `1px solid var(--ash)`                |
| Radius     | `4px`                                 |
| Max-width  | `480px`                               |
| Animation  | Scale from `0.95` + fade in, `200ms`  |

---

### Toast Notifications

| Type    | Left border                | Text                  |
| ------- | -------------------------- | --------------------- |
| Success | `3px solid var(--success)` | "Resume saved."       |
| Error   | `3px solid var(--danger)`  | "Export failed."      |
| Info    | `3px solid var(--info)`    | "Auto-saved 30s ago." |

| Property     | Value                               |
| ------------ | ----------------------------------- |
| Background   | `var(--paper)`                      |
| Animation    | Slide down from top + fade, `300ms` |
| Auto-dismiss | 4s                                  |

---

## 6. Iconography

| Property | Value                                             |
| -------- | ------------------------------------------------- |
| Set      | **Lucide React**                                  |
| Stroke   | `1.5px`                                           |
| Size     | `18px` (body), `20px` (nav), `24px` (hero)        |
| Color    | `var(--graphite)` default, `var(--signal)` active |

---

## 7. Key Visual Signatures

1. **The Orange Line** - 3px `var(--signal)` underline on active/focused elements
2. **The Oversized Letters** - 120px headings broken mid-word on landing page
3. **Raw Borders, No Shadows** - Everything has `1px solid` border
4. **Uppercase Labels** - 12-13px UPPERCASE TRACKED MONO for metadata
5. **The Diagonal Cut** - Sections divided by diagonal SVG clip-path

---

## 8. Responsive Strategy

### Breakpoints

| Name    | Min Width | Usage                         |
| ------- | --------- | ----------------------------- |
| Mobile  | 0px       | Single column, stacked        |
| Tablet  | 768px     | Two columns where appropriate |
| Desktop | 1024px    | Full layout                   |

### Mobile Adaptations

- Editor and preview stacked vertically (tabbed view)
- Sidebar collapses to icons
- Touch-friendly tap targets (min 44px)
- Swipe gestures for navigation

---

## 9. Motion & Animation

| Element      | Animation                            |
| ------------ | ------------------------------------ |
| Button hover | `translateY(-1px)`, `200ms ease-out` |
| Modal open   | Scale `0.95` → `1.0` + fade, `200ms` |
| Toast        | Slide down + fade, `300ms spring`    |
| Card hover   | `translateX(4px)` + accent appear    |
| Focus ring   | Expand from center, `150ms`          |

---

## 10. Accessibility

| Requirement         | Implementation                                  |
| ------------------- | ----------------------------------------------- |
| Color contrast      | WCAG AA minimum (4.5:1 for text)                |
| Focus indicators    | Visible focus rings on all interactive elements |
| Screen readers      | Semantic HTML, ARIA labels where needed         |
| Keyboard navigation | Full keyboard support for all interactions      |
| Motion              | Respect `prefers-reduced-motion`                |

---

## 11. Tailwind CSS Configuration

```css
@theme {
  --color-ink: #0a0a0a;
  --color-paper: #fafaf5;
  --color-signal: #ff6b35;
  --color-graphite: #3d3d3d;
  --color-ash: #e8e5e0;
  --color-success: #2d6a4f;
  --color-warning: #e9c46a;
  --color-danger: #d62828;
  --color-info: #457b9d;

  --font-display: "Space Grotesk", sans-serif;
  --font-body: "IBM Plex Sans", sans-serif;
  --font-mono: "IBM Plex Mono", monospace;

  --radius-sharp: 2px;
  --radius-soft: 4px;
}
```

---

_Last Updated: February 2026_
