# 01 — Design Identity: "Swiss Knife"

> **Philosophy:** A resume is a precision instrument. The app that builds it should feel like a high-end **editing studio** — not a SaaS template.

---

## The Soul

**In one word:** _Precision._

This app is for job seekers who take their career seriously. The design must feel **confident, sharp, and intelligent** — like opening a high-end notebook or using a professional typesetting tool.

**What it is NOT:**
- ❌ A "fun, playful" app with rounded bubbly cards
- ❌ A dark-mode "hacker" tool with neon glows
- ❌ A generic SaaS dashboard with blue buttons
- ❌ A glassmorphic blurry trendy thing

**What it IS:**
- ✅ An **editorial workspace** — think Bloomberg Terminal meets Swiss poster design
- ✅ **Ink on paper** — high-contrast, typography-driven, zero noise
- ✅ A **craft tool** — every element has a reason to exist

---

## Color Palette: "Ink & Signal"

No safe blues. No purple. No gradients. **High-contrast flat.**

### Primary Palette

| Role | Token | Value | Usage |
|------|-------|-------|-------|
| **Ink** | `--ink` | `#0A0A0A` | Primary text, headings, nav |
| **Paper** | `--paper` | `#FAFAF5` | Page backgrounds (warm off-white, not cold white) |
| **Signal** | `--signal` | `#FF6B35` | CTAs, active states, focus rings, "look here" |
| **Graphite** | `--graphite` | `#3D3D3D` | Secondary text, metadata |
| **Ash** | `--ash` | `#E8E5E0` | Borders, dividers, subtle backgrounds |

### Functional Colors

| Role | Value | Usage |
|------|-------|-------|
| **Success** | `#2D6A4F` (Forest Green) | Saved, exported, matched |
| **Warning** | `#E9C46A` (Amber) | Missing fields, attention |
| **Danger** | `#D62828` (Crimson) | Delete, errors |
| **Info** | `#457B9D` (Steel Blue) | Tips, hints |

### The Rules
1. **60-30-10**: 60% Paper, 30% Ink, 10% Signal.
2. Signal Orange is used **only** for actions. Never as a background fill.
3. **No gradients.** Flat, solid fills only. The contrast does the work.
4. Dark regions are `#0A0A0A`, never `#000000` (pure black is harsh).

---

## Typography: "Sharp Editorial"

### Font Stack

| Role | Font | Weight | Source |
|------|------|--------|--------|
| **Display** | `Space Grotesk` | 700 | Google Fonts |
| **Body** | `IBM Plex Sans` | 400, 500, 600 | Google Fonts |
| **Data/Mono** | `IBM Plex Mono` | 400, 500 | Google Fonts |

**Why Space Grotesk?** It's geometric, sharp, slightly condensed — feels technical and modern without being cold. It is NOT Inter, NOT Geist, NOT the default.

**Why IBM Plex Sans?** Designed for legibility at all sizes. Neutral but has character. Feels "professional tool" not "startup landing page."

### Type Scale (Desktop)

| Token | Size | Weight | Tracking | Usage |
|-------|------|--------|----------|-------|
| `display` | 80-120px | 700 | `-0.03em` | Landing hero only |
| `h1` | 40px | 700 | `-0.02em` | Page titles |
| `h2` | 28px | 600 | `-0.01em` | Section headers |
| `h3` | 20px | 600 | `0em` | Card titles |
| `body` | 16px | 400 | `0em` | Paragraphs |
| `label` | 13px | 500 | `0.02em` | Form labels, uppercase |
| `mono` | 13px | 400 | `0em` | Stats, data, metadata |

### The Rules
1. **Headings are TIGHT.** Letter-spacing is always negative.
2. **Labels are UPPERCASE + tracked.** Like a Swiss poster caption.
3. **Body is generous.** Line-height: 1.6. Max-width: 65ch.
4. **Display is MASSIVE.** Hero headings go 80px+ and break across lines intentionally.

---

## Geometry: Sharp Brutalist

| Element | Radius | Why |
|---------|--------|-----|
| Buttons | `2px` | Sharp = confident. Not aggressive (0px) but not safe (8px). |
| Inputs | `2px` | Matches buttons. Crisp. |
| Cards | `0px` | Zero radius. Raw edges. No softness. |
| Modals | `4px` | Slightly softer for the overlay context. |
| Chips/Tags | `2px` | Consistent with system. |
| Avatars | `50%` (circle) | Exception: humans are round. |

### The Rules
1. **NO `rounded-md` or `rounded-lg`.** Those are template territory.
2. Cards have **raw borders** (`1px solid var(--ash)`), never shadows.
3. Elevation is communicated through **border weight**, not drop-shadow.
4. **White space is the luxury.** Generous padding replaces visual decoration.

---

## Iconography

| Property | Value |
|----------|-------|
| Set | **Lucide React** |
| Stroke | `1.5px` |
| Size | `18px` (body), `20px` (nav), `24px` (hero) |
| Color | `var(--graphite)` default, `var(--signal)` active |

---

## Key Visual Signature

What makes this **unforgettable:**

1. **The Orange Line.** A 3px `var(--signal)` underline or left-border appears on the active/focused element. It's the "cursor" of the entire UI. It moves between items, marking where you are.

2. **The Oversized Letters.** On the landing page, the heading is 120px, broken mid-word across lines. Like a Swiss poster. It's dramatic and impossible to confuse with a template.

3. **Raw Borders, No Shadows.** Everything has a `1px solid` border. No `shadow-sm`. No `shadow-lg`. Flat. Confident. Like a printed page.

4. **Uppercase Labels.** All metadata, timestamps, section titles use `12-13px UPPERCASE TRACKED MONO`. It feels like a typesetting studio.

5. **The Diagonal Cut.** Sections on the landing page are divided by a diagonal SVG clip-path, not a straight horizontal line. A subtle 2-3° tilt that breaks the grid.
