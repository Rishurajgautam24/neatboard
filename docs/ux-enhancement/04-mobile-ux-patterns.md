# 04. Mobile UX Patterns & "App-Like" Feel

> **Goal**: Define the specific interaction patterns that will make the web app feel like a native mobile application.

---

## 1. The "Thumb Zone" Rule
Most users interact with their phones using one hand (thumb). Responsive design must respect the **Reachability Zone**.

*   **Green Zone (Bottom 30%)**:
    - Primary Actions: Save, Next Step, Confirm.
    - Navigation: Bottom Tabs.
*   **Yellow Zone (Middle)**:
    - Content: Scrollable forms, text, lists.
*   **Red Zone (Top 20%)**:
    - Destructive actions (Delete).
    - Non-frequent settings.
    - *Avoid placing the only "Save" button here.*

---

## 2. Gestures & Micro-interactions
Web apps often lack gestures. Adding them elevates the feeling of quality.

*   **Swipe Actions**:
    - Swipe List Items (Delete/Edit).
    - Implementation: Use libraries like `react-swipeable` or `framer-motion`.
*   **Pull to Refresh**:
    - On the Dashboard, allow pulling down to refresh the resume list.
*   **Double Tap**:
    - On Preview: Double tap to zoom in/out of the PDF.

---

## 3. Touch Targets & Spacing
*   **Minimum Target**: 44px x 44px.
*   **Separation**: Ensure at least 8px space between touch targets to prevent "fat finger" errors.
*   **Full-Width Buttons**:
    - On mobile, primary buttons should often be full width (`w-full`) and fixed at the bottom (`sticky bottom-0`) or in a fixed footer, so they are always accessible.

---

## 4. Safe Areas & Notches
Modern phones have notches and home indicator bars.

*   **Viewport Meta**:
    - Use `viewport-fit=cover` to fill the screen.
*   **CSS Environment Variables**:
    - Padding Top: `padding-top: env(safe-area-inset-top)` (Avoid notch).
    - Padding Bottom: `padding-bottom: env(safe-area-inset-bottom)` (Avoid home swipe bar).
    - *Crucial for Fixed Bottom Bars/Navs.*

---

## 5. Input Handling & Focus
*   **Auto-Capitalization**:
    - `autocapitalize="sentences"` for descriptions.
    - `autocapitalize="words"` for Names/Titles.
    - `autocapitalize="off"` for Emails.
*   **Input Mode**:
    - `inputmode="numeric"` for years/GPA.
    - `inputmode="email"` for email.
*   **Scroll Locking**:
    - When a Bottom Sheet or Menu is open, the background body content must NOT scroll. (`overflow-hidden` on body).

---

## 6. Feedback & Loading States
*   **Skeleton Screens**:
    - Never show a blank white screen. Use Skeleton loaders styling for Cards/Lists while fetching data.
*   **Toast Notifications**:
    - Show at the **Top** or **Bottom** (but above the nav bar).
    - Swipe to dismiss support.
