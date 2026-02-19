# Section Ordering Feature Plan

## Goal
Allow users to reorder resume sections (Experience, Education, Skills, etc.) using drag-and-drop and up/down buttons, reflecting the order in the live preview and PDF.

## Tasks
- [ ] Task 1: Update `SectionEditor` header UI to include `GripVertical` (drag handle), `ChevronUp`, and `ChevronDown` buttons. → Verify: Buttons render correctly on UI.
- [ ] Task 2: Implement Up/Down button logic calling `useEditorStore().reorderSections(oldIndex, newIndex)`. → Verify: Clicking buttons swaps section positions in the Editor Panel.
- [ ] Task 3: Wrap `EditorPanel`'s section list in `@dnd-kit/sortable` `SortableContext` and `DndContext`. → Verify: Sections can be dragged but might not persist yet.
- [ ] Task 4: Connect drag end event to `reorderSections` store method. → Verify: Dropping a section saves the new order and triggers preview update.
- [ ] Task 5: Verify Preview & PDF rendering. → Verify: Reordered sections appear correctly ordered in the right-hand preview panel.

## Done When
- [ ] Sections can be moved up/down via buttons.
- [ ] Sections can be dragged and dropped into new positions.
- [ ] The newly ordered sections reflect correctly in the live preview.
