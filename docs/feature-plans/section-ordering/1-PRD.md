# Section Reordering Feature: Product Requirement Document (PRD)

## 1. Problem Statement
Currently, users of EasyResume are forced to use a fixed section order (e.g., Personal Info -> Experience -> Education -> Skills -> Projects -> Certifications). This rigidity negatively impacts user success. For instance, a recent graduate typically needs to highlight their "Education" before "Experience", while a senior developer might prioritize "Experience" or "Projects". The inability to customize section order prevents users from tailoring their resume narrative to their specific career stage and target job, ultimately reducing the product's value in helping them secure interviews.

## 2. Target Audience
**Primary Users:**
- **Entry-Level/Students:** Need to emphasize Education and Projects.
- **Career Changers:** Need to emphasize transferable Skills or Projects over chronological chronological Experience.
- **Senior Professionals:** Need to emphasize Experience and high-impact Projects early in the document.

## 3. User Stories (MoSCoW Prioritized)

### MUST HAVE (Critical for MVP launch)
1. **As a job seeker**, I want to drag and drop the main resume sections in the editor, so that I can visually and intuitively reorder my resume content.
2. **As an accessibility-conscious user**, I want to click simple "Move Up" and "Move Down" buttons on a section, so that I can reorder sections without relying on a mouse drag-and-drop action.
3. **As a user**, I want the Live Preview and the exported PDF to instantly reflect the new section order, so that I can verify my changes before applying.
4. **As a returning user**, I want my custom section order to be saved automatically, so that I don't have to reorder them every time I log in.

### SHOULD HAVE (Important but not MVP-blocking)
5. **As a user**, I want the "Personal Information" and "About/Summary" sections to remain pinned at the top, so that I don't accidentally break standard resume conventions.

### COULD HAVE (Nice to have, post-MVP)
6. **As a user**, I want to drag and drop individual items *within* a section (e.g., swapping Job A and Job B). *(Note: This is logged as a separate feature request, but architecture should keep this future need in mind).*

### WON'T HAVE (Out of Scope for this iteration)
7. Customizing the layout to be multi-column drag-and-drop (e.g., dragging Skills to a side column). This iteration only handles vertical, linear reordering of the main content blocks.

## 4. Acceptance Criteria (Gherkin Format)

### Scenario 1: Reordering via Drag and Drop
> **Given** the user is on the Editor page with at least two movable sections
> **When** the user clicks the "Drag Handle" on the "Education" section and drags it above the "Experience" section
> **Then** the "Education" section should visually drop into the new position in the Editor Panel
> **And** the Live Preview panel should immediately update to show "Education" above "Experience"
> **And** the "Unsaved changes" indicator should trigger a save.

### Scenario 2: Reordering via Up/Down Buttons
> **Given** the user is on the Editor page
> **When** the user clicks the "Move Up" button on the second section in the list
> **Then** that section should swap places with the section above it in the Editor Panel
> **And** the Live Preview panel should immediately update to reflect the change.

### Scenario 3: Pinned Sections
> **Given** the user is viewing the Editor Panel
> **When** the user attempts to find a drag handle or move buttons on the "Personal Info" section
> **Then** those controls should not exist, ensuring it remains at the top.

## 5. Success Metrics
- **Usage:** > 30% of active users utilize the reordering feature on at least one resume version.
- **Engagement:** Decrease in time spent editing (users finding exactly what they need faster).
- **Qualitative:** Positive feedback regarding resume flexibility.
