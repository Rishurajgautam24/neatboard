# 01. Responsive Design Strategy

> **Goal**: Ensure EasyResume provides a seamless, professional experience across all device sizes, strictly adhering to the existing **Swiss Knife** design system.

---

## 1. Design System: "Swiss Knife" (Existing)

We maximize the current "Ink & Signal" identity, ensuring mobile feels like a natural extension of the desktop app.

### Typography
*   **Font Family**: **IBM Plex Sans** (Body) & **Space Grotesk** (Display).
*   **Mono**: **IBM Plex Mono** for technical data.
*   **Scaling**:
    *   **Body**: `16px` (Mobile) to prevent zoom, `16px` (Desktop).
    *   **Labels**: `12px` Uppercase Mono (Mobile & Desktop).

### Color Palette (Ink & Signal)
We rely on the existing CSS variables defined in `globals.css`:
*   **Ink** (`--ink` / `#0A0A0A`): Primary text and borders.
*   **Paper** (`--paper` / `#FAFAF5`): Main background.
*   **Signal** (`--signal` / `#FF6B35`): **Primary Action** color (Buttons, Focus rings, Accents).
*   **Graphite** (`--graphite` / `#3D3D3D`): Secondary text / Muted interactions.
*   **Ash** (`--ash` / `#E8E5E0`): Borders, dividers, disabled states.

---

## 2. Core Principles

1.  **Mobile-First & App-Like**:
    - The mobile web experience should feel like a native app.
    - Avoid "shrinking" the desktop UI. Instead, **reflow** and **adapt**.
    - Use **Bottom Sheets** instead of centered modals for mobile.
2.  **Fluid & Spacious**:
    - Use large margins (`p-6` to `p-8`) on desktop.
    - Use comfortable padding (`p-4` min) on mobile, but maximize screen real estate for content.
3.  **Touch-Friendly**:
    - **Minimum Touch Target**: 44x44px for all interactive elements.
    - **Thumb Zone Friendly**: Place primary actions (Save, Next, Preview) at the bottom of the screen on mobile.

---

## 3. Breakpoints (Tailwind CSS)

| Class | Breakpoint | Device Type | Behavior |
| :--- | :--- | :--- | :--- |
| `default` | < 640px | **Mobile** | Stacked layout, Bottom Navigation/Actions, Drawer Menus. |
| `sm` | 640px | **Large Phone** | Intro to 2-column grids for small cards. |
| `md` | 768px | **Tablet** | Sidebar navigation becomes viable. text density increases. |
| `lg` | 1024px | **Laptop** | Split-screen Editor/Preview activates. |
| `xl` | 1280px | **Desktop** | Max-width constraints for readability (70-80 chars per line). |

---

## 4. Navigation Strategy

### Mobile (< 768px)
*   **Top Bar**: Minimal. Logo (Left) + Profile/Avatar (Right).
*   **Bottom Bar (Optional but Recommended)**:
    - Fixed at bottom `z-50`.
    - Icons: Dashboard, Editor, Profile.
    - **FAB (Floating Action Button)**: "Create" centered over the bottom bar, using the **Signal** color.
*   **Menu**: Slide-over drawer for less frequent items (Settings, Logout).

### Desktop (≥ 768px)
*   **Header**: Sticky top bar.
*   **Navigation**: Horizontal links or Left Sidebar (depending on dashboard complexity).

---

## 5. Interaction States

*   **Touch Feedback**:
    - Use `:active` scaling (98%) on buttons to provide tactile feedback on touch.
    - Remove hover effects on touch devices to prevent "sticky" hover styles.
*   **Indicators**:
    - The "Orange Focus Line" (`.focus-line`) style must be preserved on mobile inputs.
    - Active tab states use the **Signal** color underline.

---

## 6. Accessibility (A11y)

*   **Focus Rings**: Custom focus ring using `.focus-line` pattern or `ring-signal`.
*   **Contrast**: Text must satisfy WCAG AA (4.5:1).
*   **Reduced Motion**: Respect `prefers-reduced-motion` media query to disable heavy animations.
