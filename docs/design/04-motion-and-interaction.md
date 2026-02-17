# 04 — Motion & Interaction

> Motion is **communication**, not decoration. Every animation says something.

---

## Philosophy

1. **Physics, not duration.** Use spring-based easing, not linear/ease-in-out.
2. **Purposeful.** Every animation must answer: "What is this telling the user?"
3. **Fast.** UI transitions: 150-250ms. Content reveals: 300-500ms. Page loads: 0ms perceived (skeleton).
4. **Respectful.** `prefers-reduced-motion` disables all non-essential animation.

---

## 1. The Orange Line

The signature interaction. A 3px `var(--signal)` border that **follows focus** across the interface.

- **On inputs:** Bottom border expands from center outward on focus.
- **On sidebar items:** Left border slides in from bottom on hover/active.
- **On cards:** Left accent slides up from bottom on hover.
- **On nav links:** Underline grows from left to right.

```css
/* The expanding underline */
.focus-line::after {
  content: '';
  position: absolute;
  bottom: 0; left: 50%;
  width: 0; height: 2px;
  background: var(--signal);
  transition: width 200ms ease-out, left 200ms ease-out;
}
.focus-line:focus-within::after {
  width: 100%; left: 0;
}
```

---

## 2. Page Transitions

### Enter
- Content fades in (`opacity: 0 → 1`) + slides up (`translateY: 12px → 0`).
- Duration: `300ms`, spring easing.
- **Staggered:** Children animate 50ms apart.

### Exit
- Fade out + slide up (`translateY: 0 → -8px`).
- Duration: `200ms`.

```tsx
// Framer Motion variant
const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, staggerChildren: 0.05 } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};
```

---

## 3. Scroll-Triggered Reveals

Every section on the landing page reveals on scroll.

- **Trigger:** When element enters viewport (Intersection Observer or Framer Motion `whileInView`).
- **Effect:** Fade up + stagger children.
- **Once:** Only triggers once (no re-animation on scroll back up).

```tsx
<motion.section
  initial={{ opacity: 0, y: 24 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-100px" }}
  transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
>
```

---

## 4. Micro-Interactions

### Button Hover
- `translateY(-1px)` on hover.
- Primary button: bg color transition `var(--ink) → var(--signal)`, `200ms`.
- `translateY(0)` on active (pressed feel).

### Card Hover
- `translateX(4px)` — card shifts right.
- Left accent (3px orange border) animates in from `height: 0 → 100%`.
- Transition: `200ms ease-out`.

### Checkbox / Toggle
- On check: scale bounce `1 → 1.2 → 1`, `200ms spring`.
- Checkmark draws in (`stroke-dasharray` animation).

### Drag & Drop (Editor Sections)
- Dragged item: slight rotation (`rotate: 2deg`) + elevated shadow (`4px`).
- Surrounding items: smooth `layout` animation reflow (Framer Motion `layout` prop).
- Drop: rotation returns to 0, spring settle.

### Delete
- Item shrinks: `scaleY: 1 → 0`, `opacity: 1 → 0`, `height` collapses.
- Duration: `250ms`.
- Surrounding items slide up smoothly.

---

## 5. Loading States

### Skeleton
- Shape: Ash-colored (`var(--ash)`) blocks matching content shape.
- Animation: `opacity` pulse between `0.4` and `0.7`, `1.5s` cycle.
- **NO shimmer gradient.** Pulse only.

### Button Loading
- Text replaced with a small spinning circle (`16px`, `var(--paper)` color).
- Button dims to 80% opacity.
- `pointer-events: none` during loading.

### Page Loading
- Thin top progress bar (`2px`, `var(--signal)`) that runs across the viewport top edge.
- Like YouTube/GitHub page loading indicator.

---

## 6. Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

All spring physics, scroll reveals, and micro-interactions are disabled. Opacity changes still occur (instant) for state communication.
