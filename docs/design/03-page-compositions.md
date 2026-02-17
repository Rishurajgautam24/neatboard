# 03 — Page Compositions

> Every page has a **unique topology**. No two screens look the same.

---

## 1. Landing Page: "The Manifesto"

**NOT** a standard hero split. This is a **typographic statement**.

### Layout

```
┌────────────────────────────────────────────────────────────────────┐
│  EASYRESUME                              [SIGN IN]  [GET STARTED] │  ← Ink nav bar
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│                                                                    │
│   BUILD                                                            │  ← 120px, Space Grotesk 700
│     YOUR                                                           │  ← Staggered left indent
│       FUTURE.                                                      │  ← Each line indented +40px
│                                                                    │
│   One master resume.                                               │  ← 20px body text
│   Infinite tailored versions.                                      │
│   Export pixel-perfect PDFs.                                       │
│                                                                    │
│   [GET STARTED FREE →]                                             │
│                                                                    │
├──────────────────────────╱─────────────────────────────────────────┤  ← Diagonal clip-path (2°)
│                        ╱                                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │
│  │  MASTER     │  │  TAILORED   │  │  EXPORT     │               │  ← 3 feature columns
│  │  RESUME     │  │  VERSIONS   │  │  PDF        │               │     NOT equal-width grid
│  │             │  │             │  │             │               │     Column 2 is wider (50%)
│  │  Create     │  │  Clone &    │  │  Pixel-     │               │     Columns 1, 3 are 25% each
│  │  your base  │  │  customize  │  │  perfect    │               │
│  │  once.      │  │  per job.   │  │  A4 output. │               │
│  └─────────────┘  └─────────────┘  └─────────────┘               │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│  HOW IT WORKS ──────────────────────────────────────── 3 STEPS    │  ← Full-width label bar
│                                                                    │
│  01.                      02.                     03.              │
│  WRITE                    TAILOR                  EXPORT           │
│  Build your master        Clone and cut           Download a       │
│  resume with every        for each specific       print-ready      │
│  skill and role.          job description.        PDF in seconds.  │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│  "EasyResume helped me   ★★★★★                                    │
│   land my dream job."    ─ SARAH K., PM @ GOOGLE                  │  ← Big quote, mono source
│                                                                    │
│  [GET STARTED FREE →]                                              │  ← Repeated CTA (Serial Position)
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│  EASYRESUME · 2026                              PRIVACY · TERMS   │  ← Ink footer
└────────────────────────────────────────────────────────────────────┘
```

### Key Decisions
- **Hero is 100% TEXT.** No image, no illustration, no 3D blob.
- **Staggered indent** creates visual tension without needing a split layout.
- **Feature columns are asymmetric** (25/50/25) — breaks the equal-grid cliché.
- **Diagonal divider** between hero and features — subtle but memorable.
- **Testimonial** uses massive quote marks and mono-styled attribution.

---

## 2. Dashboard: "The Workbench"

**NOT a card grid.** A **vertical list** with strong typographic hierarchy.

### Layout

```
┌────────────────────────────────────────────────────────────────┐
│  EASYRESUME                          john@mail.co · [SIGN OUT] │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  MY RESUMES ─────────────────────────────── [+ NEW RESUME]     │  ← Section label with line
│                                                                │
│  ──────┬───────────────────────────────────────────────────    │
│  12    │  TOTAL RESUMES                                        │  ← Stat left, label right
│  ──────┤                                                       │
│  34    │  TOTAL VERSIONS                                       │
│  ──────┤                                                       │
│  2h    │  LAST ACTIVE                                          │
│  ──────┴───────────────────────────────────────────────────    │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐   │
│  ▌  SENIOR PRODUCT MANAGER RESUME                         │   │  ← Orange left accent
│  ▌  3 VERSIONS · UPDATED 2H AGO · ████████░░ 72% MATCH  │   │
│  ▌  [EDIT]  [CLONE]  [EXPORT ↓]                          │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  FRONTEND DEVELOPER RESUME                             │   │
│  │  2 VERSIONS · UPDATED 1D AGO · ██████░░░░ 58% MATCH  │   │
│  │  [EDIT]  [CLONE]  [EXPORT ↓]                          │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### Key Decisions
- **Stats are inline**, not in separate cards. Think spreadsheet, not dashboard.
- **Resume items are full-width vertical blocks**, not a grid.
- **Orange left accent** only appears on the most recently edited resume (Von Restorff).
- **Keyword match** shown as a thin inline progress bar within the metadata line.
- **Hover state**: card slides right 4px + left accent animates in from bottom.

---

## 3. Editor: "The Studio"

### Layout

```
┌──────────────────────────────────────────────────────────────────┐
│  ← BACK TO DASHBOARD     SENIOR PM RESUME v2     [SAVE] [PDF ↓] │  ← Compact toolbar
├─────────┬────────────────────────────────────────────────────────┤
│ SECTIONS│                                                        │
│         │  ┌──────────────────────────────────────┐              │
│ ● ABOUT │  │                                      │              │
│   WORK  │  │        RESUME PREVIEW                │              │
│   EDUC  │  │        (Live Paper View)              │              │
│   SKILLS│  │                                      │              │
│   PROJS │  │     White A4 sheet on Paper bg       │              │
│         │  │     with actual resume rendering     │              │
│         │  │                                      │              │
│         │  └──────────────────────────────────────┘              │
│         │                                                        │
│ ────────│  ┌──────────────────────────────────────────────────┐  │
│ KEYWORD │  │ FULL NAME                                        │  │
│ ANALYSIS│  │ John Doe                                         │  │
│         │  │ ─────────────────────────                        │  │
│         │  │                                                  │  │
│         │  │ PROFESSIONAL SUMMARY                             │  │
│         │  │ Experienced product manager with 8+ years...     │  │
│         │  │ ─────────────────────────                        │  │
│         │  │                                                  │  │
│         │  │ [+ ADD SECTION]                                  │  │
│         │  └──────────────────────────────────────────────────┘  │
├─────────┴────────────────────────────────────────────────────────┤
│  AUTOSAVED 30S AGO                                  SECTION 3/7  │  ← Status bar
└──────────────────────────────────────────────────────────────────┘
```

### Key Decisions
- **Layout is NOT a 50/50 split.** Sidebar (52px) + Main area.
- **Main area scrolls between two views**: Preview at top, Editor below. OR a toggle/tab to switch between them.
- **On desktop (≥1280px)**: Preview and Editor can be shown side by side in the main area (but preview is ABOVE editor by default for mobile-first).
- **Sidebar is collapsed by default.** Ink background, white icons. Expand on hover.
- **Status bar at bottom** — mono, uppercase, subtle.
- **Section headers in the editor** are sticky with a Paper background.

---

## 4. Auth Pages: "The Gate"

### Layout

```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│                                                                │
│                     SIGN IN                                    │  ← Centered, h1 size
│                     ────────                                   │  ← Orange underline
│                                                                │
│                     EMAIL                                      │
│                     ─────────────────                          │
│                                                                │
│                     PASSWORD                                   │
│                     ─────────────────                          │
│                                                                │
│                     [SIGN IN →]                                │
│                                                                │
│                     No account? Register                       │
│                                                                │
│                                                                │
│                     EASYRESUME                                 │  ← Small, bottom, mono
└────────────────────────────────────────────────────────────────┘
```

### Key Decisions
- **Full-screen centered** — nothing else on the page. Maximum focus.
- **Paper background**, no split layout, no image panel.
- **Title underline** is `var(--signal)`.
- **Form inputs** use the ruled-line style (bottom border only).
- **No OAuth icons/buttons** unless explicitly added later.
