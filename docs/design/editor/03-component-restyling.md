# 03 — Editor Components: Per-File Restyling Guide

> This document specifies the **exact visual changes** for each editor component file. No code, just design decisions.

---

## 1. `editor-client.tsx` — Master Layout

### Current
```
h-screen flex flex-col → Toolbar → flex-1 flex (50/50 split) → KeywordPanel overlay
```

### Target
```
┌──────────────────────────────────────────────────────────────────┐
│                        TOOLBAR (56px)                            │
│  ═══════════ 3px Signal Orange border-bottom ═══════════════════│
├──┬─────────────────────────────────┬────────────────────────────┤
│  │            EDITOR               │          PREVIEW            │
│52│          (flex: 3)              │          (flex: 2)          │
│px│         bg-paper                │          bg-ink             │
│  │                                 │                             │
│  │  (scrollable)                   │  (A4 paper centered)        │
├──┴─────────────────────────────────┴────────────────────────────┤
│                     STATUS BAR (32px)                            │
└──────────────────────────────────────────────────────────────────┘
```

### Changes Spec
| Property | From | To |
|----------|------|-----|
| Editor width | `w-1/2` | `flex-[3]` (60%) |
| Preview width | `w-1/2` | `flex-[2]` (40%) |
| Divider | `border-r` (1px gray) | `w-[3px] bg-ash` (visible divider) |
| Background | Default body | `bg-paper` (editor), `bg-ink` (preview) |
| Overflow | `overflow-hidden` on wrapper | `overflow-y-auto` on editor only |
| New element | — | Status bar at bottom (32px, `bg-ink`) |
| New element | — | Section nav sidebar (52px, `bg-ink`) |
| Keyword panel | Absolute overlay right | Fixed sidebar replacing preview panel on toggle |

### Mobile (< 1024px)
| Property | Value |
|----------|-------|
| Layout | Single column, full width |
| Tab bar | Sticky below toolbar: `[EDIT] [PREVIEW]` |
| Active tab style | `border-b-2 border-signal text-ink` |
| Inactive tab style | `text-graphite` |
| Sidebar nav | Hidden (collapse into toolbar dropdown) |

---

## 2. `toolbar.tsx` — Command Bar

### Current Style
```
h-14 bg-white border-b → ArrowLeft "Dashboard" → Template dropdown → Keywords btn → Save status → Export PDF btn (blue)
```

### Target: Ink Command Bar

```
┌────────────────────────────────────────────────────────────────────────┐
│  ← DASHBOARD     │    SENIOR PM RESUME V2    │  ● SAVED    [PDF ↓]   │
│  (text-paper)     │    (label-mono, white)    │  (text-success)       │
│ ═══════════════════════════════════ 3px Signal Orange ═════════════════│
└────────────────────────────────────────────────────────────────────────┘
```

### Changes Spec
| Element | From | To |
|---------|------|-----|
| Container | `bg-white border-b` | `bg-ink` with `border-b-[3px] border-signal` |
| Height | `h-14` (56px) | `h-14` (keep) |
| Back link | `text-gray-600` with ArrowLeft | `text-paper/70 hover:text-paper` mono |
| Template selector | `border rounded-md text-sm bg-gray-50` | `bg-ink border-ash/30 text-paper` dropdown |
| Template dropdown | `bg-white shadow-lg rounded-md` | `bg-ink border border-ash/30` flat |
| Active template | `bg-blue-50 text-blue-700` | `text-signal` (no bg change) |
| Keywords button | `border rounded-md bg-blue-50` | `text-paper/70 hover:text-signal` (no border) |
| Keywords active | `bg-blue-50 border-blue-300` | `text-signal border-b-signal` underline |
| Save status | `text-gray-500` | `label-mono text-paper/50` |
| Unsaved dot | `bg-yellow-400 rounded-full` | `bg-warning` (keep round) |
| Saved check | `text-green-500 Check icon` | `text-success label-mono "SAVED"` |
| Export button | `bg-blue-600 text-white rounded-md` | `bg-paper text-ink hover:bg-signal hover:text-white rounded-[2px]` |
| Exporting state | `Loader2 animate-spin` | Same, but `text-ink` |

---

## 3. `editor-panel.tsx` — Section Container

### Current Style
```
p-4 space-y-4 → PersonalInfoEditor → SectionEditors → Add Section (dashed blue border)
```

### Target

### Changes Spec
| Element | From | To |
|---------|------|-----|
| Container | `p-4 space-y-4` | `p-6 space-y-0` (sections handle own spacing) |
| Loading spinner | `border-b-2 border-blue-600 rounded-full` | `opacity pulse` skeleton (use `SkeletonCard`) |
| Error state | `text-gray-500` | `text-graphite label-mono` centered |
| Add Section button | `bg-white rounded-lg shadow border-2 border-dashed border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600` | `border border-dashed border-ash text-graphite hover:border-signal hover:text-signal bg-transparent rounded-none` |
| Section dropdown | `bg-white rounded-lg shadow-lg border` | `bg-paper border border-ash` flat, zero radius |
| Dropdown items | `hover:bg-gray-50 text-sm` | `hover:bg-ash/30 text-sm label-mono uppercase` |

---

## 4. `section-editor.tsx` — Section Card

### Current Style
```
bg-white rounded-lg shadow p-4 mb-4 → title input (bg-transparent focus:ring-blue) → type badge → eye/trash icons
```

### Target: Flat Bordered Section Block

```
┌──────────────────────────────────────────────────────────────┐
│  EXPERIENCE ────────────────────────── (exp)   [👁] [×]     │  ← Section header (sticky)
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Role ──────────────── │ Company ────────────────    │    │  ← Item card
│  │  Location ───────────– │ Start ─────│ End ──────    │    │
│  │  • bullet 1...                                      │    │
│  │  • bullet 2...                                      │    │
│  │  [× REMOVE]                                         │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  [+ ADD ENTRY] ─────────────────────────────────────────     │
└──────────────────────────────────────────────────────────────┘
```

### Changes Spec
| Element | From | To |
|---------|------|-----|
| Container | `bg-white rounded-lg shadow p-4 mb-4` | `border-t border-ash pt-6 pb-4 mb-0` (top border only, no shadow, no radius) |
| Title input | `font-semibold text-gray-900 focus:ring-2 focus:ring-blue-500 rounded px-1` | `font-display text-lg font-bold uppercase tracking-tight text-ink focus:border-b-signal bg-transparent border-b border-transparent px-0` |
| Type badge | `text-xs text-gray-500 capitalize` | `label-mono ml-2` |
| Visibility button | `p-2 text-gray-500 hover:bg-gray-100 rounded-md` | `p-2 text-graphite hover:text-ink` (no bg change) |
| Delete button | `p-2 text-red-600 hover:bg-red-50 rounded-md` | `p-2 text-graphite hover:text-danger` (no bg change, no radius) |
| Section header | Normal flow | `sticky top-0 bg-paper z-10 pb-4` (sticks while scrolling) |
| Add item button | `text-blue-600 hover:bg-blue-50 border-dashed border-blue-300` | `text-graphite hover:text-signal border-dashed border-ash hover:border-signal rounded-none` |

---

## 5. `item-editor.tsx` — Item Cards (6 types)

### Current Style (all types)
```
bg-gray-50 rounded-lg p-4 space-y-3 → grid inputs (border-gray-300 rounded-md focus:ring-blue) → delete button (text-red-600)
```

### Target: Flat Ruled Items

### Global Changes (apply to ALL item types)
| Element | From | To |
|---------|------|-----|
| Container | `bg-gray-50 rounded-lg p-4` | `border border-ash p-5 mb-3` (zero radius) |
| All inputs | `px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500` | `input-ruled` class (bottom border only, focus:border-b-signal) |
| Input labels | Implicit (placeholder only) | Add `label-mono` block labels above each input |
| Remove button | `text-red-600 hover:text-red-700 text-sm` | `text-graphite hover:text-danger text-xs label-mono uppercase tracking-wider` text "× REMOVE" |

### Skills Type — Special Tags
| Element | From | To |
|---------|------|-----|
| Skill tag | `bg-blue-100 text-blue-800 rounded-full px-3 py-1` | `bg-ash/50 text-ink border border-ash rounded-[2px] px-3 py-1 hover:border-signal` |
| Tag input | `bg-transparent border-none w-24` | `bg-transparent border-none w-24 text-sm` |
| Tag delete × | `text-blue-600` | `text-graphite hover:text-danger` |
| Add Skill button | `text-blue-600 border-dashed border-blue-300 rounded-full` | `text-graphite hover:text-signal border-dashed border-ash hover:border-signal rounded-[2px]` |

### Projects Type — Tech Stack Tags
| Element | From | To |
|---------|------|-----|
| Tech tag | `bg-green-100 text-green-800 rounded-full` | `bg-ash/50 text-ink border border-ash rounded-[2px]` (same as skill tags) |
| Tech delete × | `text-green-600` | `text-graphite hover:text-danger` |
| Add Tech button | `text-green-600 border-dashed border-green-300 rounded-full` | Same as Add Skill |
| Label "Tech Stack" | `text-sm font-medium text-gray-700` | `label-mono` |

### BulletEditor — Inline
| Element | From | To |
|---------|------|-----|
| Bullet marker | `text-gray-400` "•" | `text-signal font-mono text-xs` "—" (em dash) |
| Bullet textarea | `border border-gray-300 rounded-md focus:ring-blue text-sm` | `input-ruled text-sm` |
| Remove bullet | `text-red-600 hover:bg-red-50 rounded` | `text-graphite hover:text-danger` |
| Add Bullet link | `text-blue-600 hover:text-blue-700` | `text-graphite hover:text-signal label-mono text-xs` "ADD BULLET →" |

---

## 6. `personal-editor.tsx` — Personal Info Block

### Current Style
```
bg-white rounded-lg shadow p-4 → h3 "Personal Information" → inputs (border-gray-300 rounded-md) → Links section
```

### Target

### Changes Spec
| Element | From | To |
|---------|------|-----|
| Container | `bg-white rounded-lg shadow p-4 mb-4` | `border-b border-ash pb-6 mb-0` (bottom border, no shadow, no radius) |
| Title | `font-semibold text-gray-900` h3 | `label-mono text-sm` "PERSONAL INFORMATION" |
| All labels | `text-sm font-medium text-gray-700` | `label-mono block mb-1` (uppercase, tracked) |
| All inputs | `px-3 py-2 border border-gray-300 rounded-md focus:ring-blue` | `input-ruled` |
| Summary textarea | Same as inputs | `input-ruled resize-y min-h-[80px]` |
| Links section label | `text-sm font-medium text-gray-700` | `label-mono` |
| Link inputs | `flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue` | `flex-1 input-ruled` |
| Remove link | `p-2 text-red-600 hover:bg-red-50 rounded-md` | `p-2 text-graphite hover:text-danger` |
| Add Link button | `text-sm text-blue-600 hover:text-blue-700` | `label-mono text-xs text-graphite hover:text-signal` "+ ADD LINK" |

---

## 7. `preview-panel.tsx` — Live Paper Preview

### Current Style
```
h-full bg-gray-200 overflow-auto p-8 → max-w-[210mm] bg-white shadow-lg p-[20mm] min-h-[297mm]
```

### Target: Dark Letterbox with Floating Paper ⭐

```
┌──────────────────────────────────┐
│              bg-ink              │
│                                  │
│     ┌──────────────────┐        │
│     │                  │        │
│     │   A4 PAPER       │        │  ← White paper on dark bg
│     │   RESUME         │        │     Creates "lightbox" effect
│     │   PREVIEW        │        │
│     │                  │        │
│     └──────────────────┘        │
│                                  │
│           zoom: 85%              │  ← Scale down for fit
│              ·                   │
└──────────────────────────────────┘
```

### Changes Spec
| Element | From | To |
|---------|------|-----|
| Container bg | `bg-gray-200` | `bg-ink` (#0A0A0A) |
| Padding | `p-8` | `p-6` (tighter) |
| Paper container | `bg-white shadow-lg` | `bg-white` (no shadow — the bg-ink contrast **is** the depth) |
| Paper border | none | `border border-ash/20` (very subtle on dark bg) |
| Loading spinner | `border-b-2 border-blue-600` | `opacity pulse` skeleton |
| Error state | `text-gray-500` | `text-paper/50 label-mono` |
| New element | — | Zoom control strip at bottom: `[−] 85% [+]` |
| Scale | 100% | `transform: scale(0.85)` + `transform-origin: top center` for initial fit |

---

## 8. `keyword-panel.tsx` — Analysis Sidebar

### Current Style
```
bg-white border-l w-80 → h3 "Keyword Analysis" → textarea (border-gray-300 rounded-md) → Analyze button (bg-blue-600) → results with colored badges
```

### Target: Right Sidebar Panel

### Changes Spec
| Element | From | To |
|---------|------|-----|
| Container | `bg-white border-l w-80` | `bg-paper border-l border-ash w-80` |
| Header | `p-4 border-b` → `font-semibold` | `p-4 border-b border-ash` → `label-mono text-sm` "KEYWORD ANALYSIS" |
| Description | `text-xs text-gray-500` | `text-xs text-graphite` |
| Textarea | `border border-gray-300 rounded-md focus:ring-blue` | `input-ruled resize-none min-h-[120px]` (but with full border for textarea context) |
| Analyze button | `bg-blue-600 text-white rounded-md` | `bg-ink text-paper w-full rounded-[2px] hover:bg-signal` |
| Error box | `bg-red-50 border border-red-200 rounded-md text-red-600` | `border-l-[3px] border-danger bg-danger/5 text-danger text-sm px-4 py-3` |
| Score display | `bg-gray-50 rounded-lg` → `text-3xl font-bold` | `border border-ash p-4` → `font-display text-3xl font-bold` |
| Score colors | `text-green-600` / `text-yellow-600` / `text-red-600` | `text-success` / `text-warning` / `text-danger` |
| Matched header | `text-green-700` with CheckCircle | `label-mono text-xs text-success` "MATCHED (N)" |
| Missing header | `text-red-700` with XCircle | `label-mono text-xs text-danger` "MISSING (N)" |
| Matched items | `bg-green-50 rounded text-sm` | `border-l-[2px] border-success bg-success/5 px-3 py-2 text-sm` |
| Missing tags | `bg-red-50 text-red-700 rounded border-red-200` | `bg-danger/5 text-danger border border-danger/20 rounded-[2px] text-xs px-2 py-1` |
| Importance badges | `bg-red-100 text-red-700 rounded` / yellow / gray | `label-mono text-[10px]` + `text-danger` / `text-warning` / `text-graphite` (no bg pills) |

---

## New Component: Status Bar

This component doesn't exist yet — add at bottom of editor.

```
┌──────────────────────────────────────────────────────────────────┐
│  ● AUTOSAVED 30S AGO                              SECTION 3/7   │
│  (text-paper/50)                              (text-paper/50)    │
└──────────────────────────────────────────────────────────────────┘
```

### Spec
| Property | Value |
|----------|-------|
| Background | `bg-ink` |
| Height | `h-8` (32px) |
| Text | `label-mono text-[11px] text-paper/50` |
| Save dot | `bg-success` (2h saved), `bg-warning` (saving), `bg-danger` (error) |
| Content left | Status: "● AUTOSAVED 30S AGO" or "● SAVING..." or "● UNSAVED" |
| Content right | "SECTION 3/7" (active section / total) |
| Padding | `px-4` |
| Position | `sticky bottom-0` |

---

## New Component: Section Nav (Sidebar)

This component doesn't exist yet — add left of editor.

```
┌──┐
│ ▌│  ← Orange accent = active section
│ A│  ← ABOUT (Personal Info)
│  │
│ W│  ← WORK (Experience)
│ E│  ← EDUCATION
│ S│  ← SKILLS
│ P│  ← PROJECTS
│ C│  ← CERTIFICATIONS
│  │
│──│
│ K│  ← KEYWORDS toggle
└──┘
```

### Spec
| Property | Value |
|----------|-------|
| Background | `bg-ink` |
| Width | `52px` collapsed, `200px` expanded (on hover) |
| Icons | Lucide icons, `text-paper/50`, `18px`, `1.5px` stroke |
| Active | `text-signal` + `border-l-[3px] border-signal` |
| Hover (collapsed) | `text-paper` |
| Hover (expanded) | Show full label in `label-mono text-paper text-xs` |
| Section scroll | Click scrolls editor to that section (`scrollIntoView`) |
| Transition | `width 200ms ease-out` |
| z-index | `z-10` |
