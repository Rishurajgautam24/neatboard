# Section Reordering PRD

## 1. Problem Statement
Users currently cannot change the order of sections (e.g., placing "Education" above "Experience") in the editor or the final resume output. This limits the ability to prioritize information based on career stage (e.g., new grads prefer Education first).

## 2. Target Audience
- **Primary:** Job seekers customizing their resume narrative.
- **Secondary:** New graduates who need to emphasize education over limited experience.

## 3. User Stories
1. **As a user**, I want to drag and drop sections in the editor so that I can easily reorder them. (Priority: P0)
2. **As a user**, I want to click simple "Move Up" / "Move Down" buttons on a section if I cannot or prefer not to drag and drop. (Priority: P1)
3. **As a user**, I want the Preview panel and exported PDF to immediately reflect my chosen section order. (Priority: P0)

## 4. Acceptance Criteria
- [ ] Users can reorder main sections (Experience, Education, Projects, etc.).
- [ ] The `Personal Information` block remains pinned at the top and cannot be reordered.
- [ ] Reordering triggers an autosave and sets `hasUnsavedChanges`.
- [ ] The `PreviewPanel` updates in real-time to reflect the new order.
- [ ] The PDF export respects the custom section order.

## 5. Technical Approach & Design
- **State:** `editor.store.ts` already has a `reorderSections(oldIndex, newIndex)` method.
- **UI Interaction:** Use `@dnd-kit/sortable` (already installed in `package.json`) to implement a drag handle on the `SectionEditor` headers in `EditorPanel`.
- **Alternative UI:** Add `ChevronUp` and `ChevronDown` icons to the `SectionEditor` header next to the Eye/Trash icons for accessible reordering.

## 6. Out of Scope
- Reordering items *within* a section (e.g., moving one job above another). This is a separate feature.
