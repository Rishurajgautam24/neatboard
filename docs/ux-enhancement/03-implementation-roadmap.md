# 05. Implementation Roadmap (Pro Max)

> **Goal**: Step-by-step guide to executing the responsive design updates, strictly adhering to the "Swiss Knife" (Ink & Signal) design system.

---

## Phase 1: Foundation & Token Extraction (Estimated: 2 Hours)

1.  **Dependencies**:
    - Install `framer-motion` (for bottom sheets/animations).
    - Install `lucide-react` (if not present) for consistent SVG icons.
    - Install `@use-gesture/react` (for swipe actions, drag).
2.  **Theme Alignment**:
    - Verify `tailwind.config.ts` extends the theme with "Ink", "Signal", "Paper" correctly mapped to CSS variables.
    - Create a `components/ui/theme-provider.tsx` (if needed) to ensure consistent token usage.

---

## Phase 2: Core Components Adaptation (Estimated: 8 Hours)

1.  **Navigation**:
    - Implement `MobileBottomNav` component (sticky, z-50).
        - Use `bg-paper` with `border-t border-ash`.
        - Active icons use `text-signal`.
    - Hide Standard Navbar on mobile breakpoints.
2.  **Interactive Elements**:
    - Create `BottomSheet` component using Radix UI Dialog or Drawer.
        - Handle: `bg-ink` (for drag handle) or `bg-ash`.
    - Update `Button` component to support touch feedback animations (`active:scale-95`).
3.  **Inputs**:
    - Update `Input` components to use the `.input-ruled` class or equivalent mobile-friendly height (`h-11` or `h-12`).
    - Ensure font size is `text-base` (16px) on mobile.

---

## Phase 3: The Resume Editor (Mobile Focus) (Estimated: 12 Hours)

1.  **Refactor Layout**:
    - Create `MobileEditorLayout` (Tabbed: Input vs Preview).
        - Tab Active State: Uses specific `border-b-2 border-signal`.
    - Create `DesktopEditorLayout` (Split View).
2.  **Section Management**:
    - Implement **Swipe-to-Delete** for list items.
        - Reveal Action Background: `bg-danger` (Red) or `bg-ash` (Gray).
    - Replace Modals with **Bottom Sheets** for adding new items on mobile.
3.  **Preview**:
    - Implement Pinch-to-Zoom for the PDF preview on mobile.

---

## Phase 4: Dashboard & "App Feel" (Estimated: 6 Hours)

1.  **Resume List**:
    - Convert Grid to **List View** on mobile.
    - Card Styles: Use `.card-accent` class (orange left border) for consistency.
    - Add **Pull-to-Refresh** gesture.
2.  **Gestures**:
    - Add swipeable rows for quick actions.
3.  **Loading States**:
    - Replace spinners with **Skeleton Screens** using `bg-ash/20`.

---

## Phase 5: QA & Polish (Estimated: 4 Hours)

1.  **Thumb Zone Testing**:
    - Verify all primary actions (colored in "Signal" Orange) are in the bottom 30% of screen.
2.  **Notch/Safe Area**:
    - Verify content isn't obscured by notches.
3.  **Color Consistency**:
    - Ensure no hardcoded hex values are used; only `var(--ink)`, `var(--signal)`, etc.

---

## Total Estimated Time: ~32 Hours
