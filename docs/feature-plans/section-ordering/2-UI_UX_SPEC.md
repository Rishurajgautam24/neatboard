# Section Reordering: UI/UX Specification

## 1. Overview
This feature introduces vertical reordering of main resume sections within the existing `EditorPanel`. It relies on two interaction models: Drag-and-Drop (primary) and Button Clicks (secondary/accessibility).

## 2. Component Design: Section Header
The existing Section Header in the Editor Panel needs to be updated to accommodate the new controls.

**Current State (Right-aligned controls):**
`[Eye Icon] [Trash Icon]`

**New State:**
1. **Left-aligned (Drag Handle):**
   - Icon: `GripVertical` (from `lucide-react`)
   - Placement: Immediately to the left of the section title input.
   - Interaction: `cursor-grab` on hover, `cursor-grabbing` on active drag.
   - Color: `text-graphite` (muted), `hover:text-ink` on hover.

2. **Right-aligned (Action Group):**
   - Order: `[Move Up] [Move Down] | [Hide/Show] [Delete]`
   - Icons: `ChevronUp`, `ChevronDown`, separated by a tiny visual gap or pipe from the destructive/visibility actions.
   - States:
     - If section is at the very top (index 0 of movable sections), the `ChevronUp` button is disabled (opacity 50%, cursor-not-allowed).
     - If section is at the very bottom, the `ChevronDown` button is disabled.

## 3. Interaction Design (Drag and Drop)
- **Library:** `@dnd-kit` (Core, Sortable, Utilities).
- **Feedback:**
  - While dragging, the dragged section should have a slight drop shadow (`shadow-md`) and perhaps a subtle border highlight (`border-signal`) to distinguish it from the list.
  - The list underneath should animate smoothly to make room for the drop target.
- **Constraint:** Restrict dragging to the vertical axis only (`restrictToVerticalAxis` modifier from `dnd-kit`).

## 4. Edge Cases & States
1. **Empty State:** If a resume only has "Personal Info" and one section (e.g., just "Experience"), the drag handle and up/down arrows should either be hidden or disabled, as there is nothing to reorder with.
2. **Mobile View:** On mobile devices, precise drag-and-drop can be difficult. The `ChevronUp` and `ChevronDown` buttons serve as the primary, reliable interaction method for touch screens. Ensure the touch target size for these buttons is at least 44x44px (using padding, not necessarily visual icon size).
3. **Save State:** Reordering constitutes a content change. The "Autosave" indicator in the top right of the editor toolbar must trigger immediately upon a successful reorder.

## 5. Mockup / Layout Reference

```text
===========================================================
[ Grip ]  [ EX P E R I E N C E ] (type)     [^] [v]  [O] [X]
===========================================================
Role:          [                 ]
Company:       [                 ]
...
```
