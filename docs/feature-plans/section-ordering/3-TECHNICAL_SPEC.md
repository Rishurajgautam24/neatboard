# Section Reordering: Technical Hand-off

## 1. Feature Context
This document translates the PRD and UI/UX Spec into actionable engineering steps. The goal is to implement section reordering using the existing state management (`zustand`) and the pre-installed drag-and-drop library (`@dnd-kit`).

## 2. Current Architecture Hooks
- **State:** `src/store/editor.store.ts` already contains a `reorderSections: (oldIndex: number, newIndex: number) => void` method. This handles the array mutation and triggers the unsaved changes flag.
- **UI Loop:** The `EditorPanel` iterates over `content.sections` and maps them to `SectionEditor` components. The PDF and Preview Panel rely entirely on the order of the `sections` array in the store. Therefore, updating the array order automatically fixes the preview and export.

## 3. Engineering Implementation Plan

### Phase 1: Up/Down Button Implementation (Accessibility & Mobile)
1. **Target:** `src/components/editor/section-editor.tsx`
2. **Props Update:** Pass `index` and `totalSections` to `SectionEditor` from `EditorPanel` so it knows its position.
3. **UI Addition:** Add `ChevronUp` and `ChevronDown` icons to the header.
4. **Action:** Wire the buttons to call `useEditorStore().reorderSections(index, index - 1)` (Up) and `reorderSections(index, index + 1)` (Down). Ensure disabled states for `index === 0` and `index === totalSections - 1`.

### Phase 2: Drag and Drop Implementation (`dnd-kit`)
1. **Target:** `src/components/editor/editor-panel.tsx`
2. **Dependencies:** Import `DndContext`, `closestCenter`, `KeyboardSensor`, `PointerSensor`, `useSensor`, `useSensors` from `@dnd-kit/core`. Import `SortableContext`, `verticalListSortingStrategy` from `@dnd-kit/sortable`.
3. **Wrapper:** Wrap the section mapping in the `EditorPanel` with `<DndContext>` and `<SortableContext>`.
   - Items array for `SortableContext` will be `content.sections.map(s => s.id)`.
4. **Drag End Handler:** Implement `handleDragEnd(event)`. If `over` exists and `active.id !== over.id`, find the `oldIndex` and `newIndex` based on the IDs, and call `reorderSections(oldIndex, newIndex)`.

### Phase 3: Sortable Item Wiring
1. **Target:** `src/components/editor/section-editor.tsx`
2. **Hook:** Use `useSortable({ id: sectionId })`.
3. **Ref:** Attach `setNodeRef` to the outermost `<div>` of the `SectionEditor`. Attach `style={{ transform: CSS.Transform.toString(transform), transition }}`.
4. **Handle:** Attach `listeners` and `attributes` from `useSortable` ONLY to the specific `GripVertical` icon in the header, NOT the whole section (so users can still click into inputs).

## 4. Risks & Considerations
- **Z-Index Issues:** When dragging a massive DOM node like a Section, ensure the dragged element appears above the sticky headers of other sections. `dnd-kit` usually handles this via inline styles, but watch out for `sticky top-0` conflicts in the Section Header.
- **Performance:** Reordering triggers a full re-render of the preview panel. Ensure the preview panel's debounce logic handles rapid consecutive reorders gracefully without crashing the Playwright PDF generation process in development.
