# 02. Component Breakdown & Responsive Behavior

> **Goal**: Detailed specifications for key application components, ensuring an "App-Like" feel on mobile while strictly adhering to the **Swiss Knife** (Ink & Signal) design system.

---

## 1. Navigation Bar (Navbar)

### Desktop (> 768px)
*   **Layout**: `flex-row`, `items-center`, `justify-between`.
*   **Visual**: Solid `bg-paper` with a subtle bottom border (`border-b border-ash`). **No Glassmorphism**.
*   **Structure**: Logo (Left) | Links (Center) | Auth/Profile (Right).
*   **Typography**: Links use `label-mono` style (uppercase, tracked).

### Mobile (< 768px)
*   **Layout**: Compact Header + **Bottom Navigation**.
*   **Header**: `h-14` flex container. Logo (Space Grotesk) centered or left.
*   **Bottom Nav**:
    - Fixed at bottom (`z-50`).
    - Background: `bg-paper` with top border `border-ash`.
    - Icons: `text-graphite` (inactive) -> `text-signal` (active).
    - Hides on scroll-down (optional) to maximize reading area.

---

## 2. Resume Dashboard (Grid vs List)

### Desktop
*   **View**: Grid (Cards) detailed with thumbnail previews.
*   **Card Style**: `bg-white` border `border-ash`.
*   **Hover Effect**: Uses the `.card-accent` class (left border expands with `bg-signal`).

### Mobile
*   **View**: **List View**.
*   **Layout**: Left (Icon) | Center (Title + Date) | Right (Action Menu).
*   **Swipe Actions**:
    - Swipe left to reveal actions.
    - Background of revealed area: `bg-ash` (Neutral) or `bg-danger` (Delete).
    - **Tap Area**: Entire row is clickable.

---

## 3. Resume Editor (Complex Input)

> **Pro Max UX**: Separate "Writing" from "Viewing" on mobile.

### Desktop (> 1024px)
*   **Layout**: **Split View** (50/50).
*   **Left**: Scrollable Form (Inputs).
*   **Right**: Sticky PDF Preview.

### Mobile (< 1024px) - "Focus Mode"
*   **Default View**: **Tabbed Interface**.
    - Tabs: `[ DATA ]` `[ PREVIEW ]`.
    - Active Tab: **Signal** color underline (`border-b-2 border-signal`).
*   **Input Style**:
    - Use global `.input-ruled` class (bottom border only).
    - Labels: `.label-mono` (uppercase, small).
    - Focus: `.focus-line` animation (orange expander).
*   **Preview Mode**:
    - Full screen PDF render.
    - Pinch-to-zoom support.

---

## 4. Modals vs. specialized Views

### Desktop
*   **Modals**: Centered, sharp corners (`rounded-none` or `rounded-sm`), `border border-ink`.

### Mobile -> **Bottom Sheets**
*   **Pattern**: Use a Bottom Sheet (Drawer) for selection/confirmation.
*   **Visual**: `bg-paper` with Top Handle (`w-12 h-1 bg-ash rounded-full`).
*   **Reachability**: Keeps interaction in the bottom 30% of the screen.

---

## 5. Forms & Inputs (Strict Theme Compliance)

### Universal
*   **Class**: Always use `.input-ruled`.
    - *No boxed inputs.*
    - *No gray backgrounds.*
*   **Focus**: Relies on the `.focus-line` pseudo-element (Orange/Signal).
*   **Labels**: Always `.label-mono`.

### Mobile Specifics
*   **Virtual Keyboard Handling**:
    - Ensure the active input scrolls into view.
    - Use `inputmode` attributes (`tel`, `email`, `numeric`).
*   **Date Pickers**:
    - Native mobile picker (`type="date"`) styled to look like `.input-ruled`.

---

## 6. Landing Page Highlights

*   **Hero**: Text Center. Large "Get Started" button (Primary Variant: `bg-ink text-white hover:bg-signal`).
*   **Typography**: Huge `Space Grotesk` headings.
