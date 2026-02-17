# 05 — Implementation Roadmap

> From tokens to production in 5 phases.

---

## Phase 1: Design Tokens & Global CSS (Day 1)

### Files to change:
- `src/app/globals.css` — Add CSS custom properties, font imports, base resets
- `src/app/layout.tsx` — Swap Geist fonts for Space Grotesk + IBM Plex
- `tailwind.config.ts` / `@theme` — Extend with custom tokens
- `public/noise.svg` — Add subtle SVG noise texture (optional)

### Tokens to define:
```css
:root {
  --ink: #0A0A0A;
  --paper: #FAFAF5;
  --signal: #FF6B35;
  --graphite: #3D3D3D;
  --ash: #E8E5E0;
  --success: #2D6A4F;
  --warning: #E9C46A;
  --danger: #D62828;
  --info: #457B9D;
}
```

### Verify:
- [ ] Fonts load via `next/font/google`
- [ ] All color tokens available in Tailwind
- [ ] `body` uses `--paper` bg, `--ink` text

---

## Phase 2: Base Components (Day 2-3)

Build the reusable primitives in `src/components/ui/`:

| Component | File | Priority |
|-----------|------|----------|
| Button (Primary, Wire, Ghost) | `button.tsx` | P0 |
| Input (Ruled) | `input.tsx` | P0 |
| Textarea | `textarea.tsx` | P0 |
| Select | `select.tsx` | P1 |
| Card | `card.tsx` | P0 |
| Modal | `modal.tsx` | P0 |
| Toast | `toast.tsx` | P1 |
| Skeleton | `skeleton.tsx` | P2 |

### Verify:
- [ ] Each component uses design tokens (no hardcoded colors)
- [ ] All interactive elements have `cursor-pointer`
- [ ] Focus states use `var(--signal)` outline
- [ ] Keyboard navigation works
- [ ] Reduced motion respected

---

## Phase 3: Page Layouts (Day 3-5)

### Landing Page (`src/app/page.tsx`)
- Massive staggered typography hero
- Asymmetric feature columns (25/50/25)
- Diagonal section divider
- Scroll-triggered reveals (Framer Motion)
- Ink nav bar

### Auth Pages (`src/app/(auth)/`)
- Full-screen centered form
- Ruled inputs
- Signal orange title underline

### Dashboard (`src/app/(dashboard)/`)
- Ink top bar
- Inline stat strip
- Full-width vertical resume cards with left accent

### Verify:
- [ ] No page uses a standard hero split
- [ ] No page uses equal-width grid columns
- [ ] Template Test: "Could this be a Vercel template?" → NO

---

## Phase 4: Editor Overhaul (Day 5-7)

- Collapsed sidebar (52px, ink bg)
- Ruled-line form inputs for editor fields
- Preview panel with white A4 paper effect
- Sticky section headers
- Drag-and-drop with rotation + spring settle
- Bottom status bar (mono, uppercase)
- Inline keyword match bar

### Verify:
- [ ] Editor feels like a professional tool, not a form
- [ ] Preview clearly separated from editor (paper-on-desk metaphor)
- [ ] All section transitions are smooth (layout animations)

---

## Phase 5: Polish & Motion (Day 7-8)

- Page transition animations (fade + slide + stagger)
- Orange Line focus interactions across all pages
- Toast notification system
- Loading skeletons for dashboard and editor
- Progress bar (top-of-page, YouTube-style)
- Reduced motion media query
- Responsive testing at 375px, 768px, 1024px, 1440px

### Verify:
- [ ] Memory Test: Will users remember this design?
- [ ] Dribbble Test: Would I stop scrolling?
- [ ] Depth Test: Is there actual layering (not flat)?
- [ ] Animation Test: Do things MOVE purposefully?

---

## Dependencies to Install

```
framer-motion       # Motion library
@next/font          # (already included)
lucide-react        # (already included)
```

Google Fonts (via `next/font/google`):
- `Space Grotesk` (700)
- `IBM Plex Sans` (400, 500, 600)
- `IBM Plex Mono` (400, 500)
