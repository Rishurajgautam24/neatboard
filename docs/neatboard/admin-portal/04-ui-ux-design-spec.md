# 04 — Admin Portal: UI/UX Design Specification

> Design system, component library, wireframes, interaction patterns, and responsive behavior for the Admin Portal.

---

## 1. Design Philosophy

### 1.1 Principles

| Principle | Application |
|-----------|-------------|
| **Data density over whitespace** | Admin screens show more data per viewport than consumer pages |
| **Scan-ability** | Tables, badges, and consistent alignment let admins scan quickly |
| **Action proximity** | Actions appear near the data they affect (row-level buttons, inline edits) |
| **Non-destructive defaults** | Soft deletes, confirmation modals, undo capabilities |
| **Swiss Knife heritage** | Same Ink/Signal DNA as EasyResume and NeatBoard, adapted for admin density |

### 1.2 Design System Extension

The Admin Portal extends the existing **Swiss Knife (Ink & Signal)** design system rather than introducing a new one. This ensures visual consistency across all three surfaces (EasyResume, NeatBoard, Admin).

---

## 2. Color System

### 2.1 Core Palette (Inherited from Swiss Knife)

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-paper` | `#fdfbf7` (Cream) | Main content background |
| `--text-ink` | `#0a0a0a` (Ink black) | Primary text, headers |
| `--text-graphite` | `#4a4a4a` (Graphite) | Secondary text, labels |
| `--text-signal` | `#ff6b35` (Signal orange) | Accent, CTAs, active states |
| `--border-ash` | `#e5e0d8` (Ash) | Borders, dividers |

### 2.2 Admin-Specific Extensions

| Token | Value | Usage |
|-------|-------|-------|
| `--admin-sidebar-bg` | `#0a0a0a` (Ink) | Sidebar background |
| `--admin-sidebar-text` | `#94a3b8` (Slate 400) | Sidebar inactive text |
| `--admin-sidebar-active` | `#ffffff` (White) | Sidebar active text/icon |
| `--admin-sidebar-hover` | `#1e293b` (Slate 800) | Sidebar hover background |
| `--status-success` | `#22c55e` (Green 500) | Active, verified, success |
| `--status-warning` | `#f59e0b` (Amber 500) | Pending, attention needed |
| `--status-error` | `#ef4444` (Red 500) | Failed, rejected, error |
| `--status-info` | `#3b82f6` (Blue 500) | Informational, neutral action |
| `--chart-primary` | `#ff6b35` (Signal) | Primary chart color |
| `--chart-secondary` | `#3b82f6` (Blue) | Secondary chart color |
| `--chart-tertiary` | `#8b5cf6` (Violet) | Tertiary chart color |

### 2.3 Status Badge System

| Status | Background | Text | Border |
|--------|-----------|------|--------|
| Active / Verified / Success | `bg-green-50` | `text-green-700` | `border-green-200` |
| Pending / Warning | `bg-amber-50` | `text-amber-700` | `border-amber-200` |
| Failed / Rejected / Error | `bg-red-50` | `text-red-700` | `border-red-200` |
| Inactive / Cancelled | `bg-slate-50` | `text-slate-500` | `border-slate-200` |
| Running / Processing | `bg-blue-50` | `text-blue-700` | `border-blue-200` |
| Premium | `bg-signal/10` | `text-signal` | `border-signal/20` |

---

## 3. Typography

### 3.1 Font Stack (Inherited)

| Role | Font | Weight |
|------|------|--------|
| **Display / Headings** | Space Grotesk | 600, 700 |
| **Body / Mono** | IBM Plex Mono | 400, 500, 600 |

### 3.2 Admin Type Scale

| Element | Font | Size | Weight | Usage |
|---------|------|------|--------|-------|
| Page Title | Space Grotesk | 24px / 1.5rem | 700 | Page headers |
| Section Title | Space Grotesk | 18px / 1.125rem | 600 | Card headers, section dividers |
| Table Header | IBM Plex Mono | 11px / 0.6875rem | 600 | Column headers (uppercase, tracking-wider) |
| Table Cell | IBM Plex Mono | 13px / 0.8125rem | 400 | Data values |
| KPI Value | Space Grotesk | 28px / 1.75rem | 700 | Dashboard metric values |
| KPI Label | IBM Plex Mono | 11px / 0.6875rem | 500 | Dashboard metric labels |
| Badge Text | IBM Plex Mono | 11px / 0.6875rem | 500 | Status badges |
| Sidebar Label | IBM Plex Mono | 12px / 0.75rem | 500 | Navigation items |

---

## 4. Layout System

### 4.1 Admin Shell

```
┌──────────────────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌───────────────────────────────────────────────┐   │
│ │          │ │  Admin Header (breadcrumb + search + profile) │   │
│ │          │ ├───────────────────────────────────────────────┤   │
│ │  Sidebar │ │                                               │   │
│ │  (240px) │ │                                               │   │
│ │          │ │          Content Area                         │   │
│ │  Groups  │ │          (max-width: 1280px)                  │   │
│ │  - Dash  │ │                                               │   │
│ │  - Users │ │                                               │   │
│ │  - ...   │ │                                               │   │
│ │          │ │                                               │   │
│ │  Links   │ │                                               │   │
│ │  - ER    │ │                                               │   │
│ │  - NB    │ │                                               │   │
│ └──────────┘ └───────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

### 4.2 Dimensions

| Element | Value |
|---------|-------|
| Sidebar width (expanded) | 240px |
| Sidebar width (collapsed) | 64px |
| Header height | 56px |
| Content max-width | 1280px |
| Content padding | 24px (desktop), 16px (mobile) |
| Card border-radius | 12px |
| Table row height | 48px |

### 4.3 Responsive Breakpoints

| Breakpoint | Behavior |
|-----------|----------|
| `>= 1280px` | Sidebar expanded + full content |
| `1024–1279px` | Sidebar collapsed (icons only) + full content |
| `768–1023px` | Sidebar as overlay drawer + full content |
| `< 768px` | Hamburger menu + stacked content |

---

## 5. Component Library

### 5.1 KPI Card

```
┌─────────────────────────┐
│  ↗  Total Users          │     ← Lucide icon + label (mono, 11px)
│                          │
│     12,847               │     ← Value (Space Grotesk, 28px, bold)
│     ↑ 12.3% vs last mo  │     ← Trend (green ↑ or red ↓)
└─────────────────────────┘
```

**Specs:**
- Background: white
- Border: 1px `--border-ash`
- Border-radius: 12px
- Padding: 20px
- Hover: subtle shadow (`shadow-sm` → `shadow-md`)
- Click: navigates to relevant module

---

### 5.2 Data Table

```
┌──────────────────────────────────────────────────────────────────┐
│  [Search input]                    [Status ▼]  [Role ▼]  [Clear]│
├──────────┬──────────────┬──────────┬──────────┬─────────────────┤
│  NAME    │  EMAIL       │  ROLE    │  STATUS  │  ACTIONS        │
├──────────┼──────────────┼──────────┼──────────┼─────────────────┤
│  John D  │  john@co.com │  ADMIN   │ ● Active │  [Edit] [...]   │
│  Jane S  │  jane@co.com │  CAND.   │ ● Active │  [Edit] [...]   │
│  Bob M   │  bob@co.com  │  REF.    │ ○ Pending│  [Edit] [...]   │
├──────────┴──────────────┴──────────┴──────────┴─────────────────┤
│  Showing 1-50 of 12,847              [← Prev]  1 2 3 4  [Next→]│
└──────────────────────────────────────────────────────────────────┘
```

**Specs:**
- Header row: `bg-slate-50`, font-mono, 11px, uppercase, tracking-wider
- Body rows: 48px height, `hover:bg-slate-50`
- Alternate row coloring: none (clean look)
- Borders: horizontal only (`border-b border-ash`)
- Status: colored dot + text
- Actions: icon buttons (Edit → Pencil, More → Ellipsis)
- Pagination: standard prev/next + page numbers
- Empty state: centered illustration + "No results found" message

---

### 5.3 Status Badge

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  ● VERIFIED  │    │  ○ PENDING   │    │  ✕ REJECTED  │
└──────────────┘    └──────────────┘    └──────────────┘
```

**Specs:**
- Pill shape: `rounded-full`
- Padding: `px-2.5 py-0.5`
- Font: IBM Plex Mono, 11px, 500
- Colors: see Status Badge System (Section 2.3)

---

### 5.4 Sidebar Navigation Item

```
 Active:    │ ■ ████  Dashboard    │    bg-white/10, text-white
 Inactive:  │   ────  Users        │    text-slate-400
 Hover:     │   ────  Companies    │    bg-slate-800, text-slate-200
```

**Specs:**
- Height: 40px
- Padding: `px-3 py-2`
- Border-radius: 8px
- Active indicator: 3px left border in Signal Orange
- Icon: 18px Lucide icon
- Text: IBM Plex Mono, 13px, 500
- Group separator: horizontal line with group label (10px, uppercase)

---

### 5.5 Alert Banner

```
┌─ ⚠ ──────────────────────────────────────────────────────────────┐
│  Scrape Failed: Stripe — last scrape at 2:15 AM returned 0      │
│  jobs (Error: 403 Forbidden). [View Logs →]             [Dismiss]│
└──────────────────────────────────────────────────────────────────┘
```

**Specs:**
- Border-left: 4px in status color (red for error, amber for warning)
- Background: status light color (`bg-red-50` or `bg-amber-50`)
- Icon: Lucide AlertTriangle / AlertCircle
- Action link: navigates to relevant page
- Dismiss: marks as read (does not delete)
- Stack vertically, max 3 visible (rest collapsed with "Show N more")

---

### 5.6 Confirmation Modal

```
┌─────────────────────────────────────────────┐
│  ⚠ Change User Role                         │
│                                              │
│  Change role for john@company.com            │
│  from CANDIDATE to ADMIN?                    │
│                                              │
│  This will grant full admin access           │
│  to the platform.                            │
│                                              │
│              [Cancel]    [Confirm Change]     │
└──────────────────────────────────────────────┘
```

**Specs:**
- Overlay: `bg-black/30`
- Modal: white, `rounded-xl`, `shadow-xl`
- Max-width: 480px
- Padding: 24px
- Title: Space Grotesk, 18px, 600
- Primary button: Signal Orange background for non-destructive, Red for destructive
- Secondary button: ghost/outline

---

### 5.7 Quick Action Card

```
┌─────────────────────────┐
│  ✅  Verify Referrers    │
│      3 pending           │
└─────────────────────────┘
```

**Specs:**
- Background: white
- Border: 1px `--border-ash`
- Hover: border becomes `--text-signal`, shadow-sm
- Icon: Lucide icon, 20px
- Count: Signal Orange if actionable
- Click: navigates to relevant page
- `cursor-pointer` always

---

## 6. Page Wireframes

### 6.1 Admin Dashboard

```
┌─ Sidebar ─┐ ┌───────────────────────────────────────────────────────┐
│            │ │  Admin / Dashboard                          🔔  👤   │
│  📊 Dash   │ ├───────────────────────────────────────────────────────┤
│  👥 Users  │ │                                                       │
│  🏢 Comp   │ │  ┌──── ALERTS (2) ────────────────────────────────┐  │
│  💼 Jobs   │ │  │ ⚠ 3 referrers pending > 48h [Review →]        │  │
│  ✅ Refs   │ │  │ 🔴 Stripe scrape failed 2h ago [View →]        │  │
│  ───────── │ │  └────────────────────────────────────────────────┘  │
│  🔄 Scrape │ │                                                       │
│  💰 Finance│ │  ┌─ KPI ─┐ ┌─ KPI ─┐ ┌─ KPI ─┐ ┌─ KPI ─┐ ┌─ KPI ─┐│
│  🌐 Domains│ │  │Users  │ │Active │ │Pending│ │Revenue│ │Scrape │ │
│  ───────── │ │  │12,847 │ │Jobs   │ │Verify │ │$8,420 │ │Rate   │ │
│  ⚙ Settings│ │  │↑12.3% │ │10,240 │ │  3    │ │↑23.5% │ │ 94%   │ │
│            │ │  └───────┘ └───────┘ └───────┘ └───────┘ └───────┘ │
│  ───────── │ │                                                       │
│  ← ER      │ │  ┌─ Quick Actions ────────────────────────────────┐  │
│  ← NB      │ │  │ [✅ Verify (3)] [🏢 Add Co.] [🔄 Scrape] [💰]│  │
│            │ │  └────────────────────────────────────────────────┘  │
│            │ │                                                       │
│            │ │  ┌─ Activity Feed ─────────────────────────────────┐  │
│            │ │  │  10:32 AM  New user: jane@columbia.edu          │  │
│            │ │  │  10:15 AM  Scrape complete: Notion (45 jobs)    │  │
│            │ │  │   9:48 AM  Referrer approved: bob@stripe.com    │  │
│            │ │  │   9:30 AM  Payment: $29 from alex@...           │  │
│            │ │  └────────────────────────────────────────────────┘  │
└────────────┘ └───────────────────────────────────────────────────────┘
```

> **Note:** Icons above are descriptive labels only. Implementation must use **Lucide React SVG icons**.

### 6.2 User Directory

```
┌─ Sidebar ─┐ ┌───────────────────────────────────────────────────────┐
│            │ │  Admin / Users                              🔔  👤   │
│  (nav)     │ ├───────────────────────────────────────────────────────┤
│            │ │  ┌─ Filters ──────────────────────────────────────┐  │
│            │ │  │ [🔍 Search by name/email    ]  [Role ▼] [Sub▼]│  │
│            │ │  └────────────────────────────────────────────────┘  │
│            │ │                                                       │
│            │ │  NAME         EMAIL              ROLE     STATUS     │
│            │ │  ─────────────────────────────────────────────────── │
│            │ │  John Doe     john@co.com        ADMIN   ● Active   │
│            │ │  Jane Smith   jane@co.com        CAND.   ● Active   │
│            │ │  Bob Miller   bob@stripe.com     REF.    ● Active   │
│            │ │  Alice Wang   alice@co.com       BOTH    ★ Premium  │
│            │ │  ...                                                 │
│            │ │                                                       │
│            │ │  Showing 1-50 of 12,847     [← Prev] 1 2 3 [Next→] │
└────────────┘ └───────────────────────────────────────────────────────┘
```

### 6.3 Company Detail

```
┌─ Sidebar ─┐ ┌───────────────────────────────────────────────────────┐
│            │ │  Admin / Companies / Stripe                  🔔  👤  │
│  (nav)     │ ├───────────────────────────────────────────────────────┤
│            │ │  ┌─ Company Info ──────────────────────────────────┐  │
│            │ │  │  [Stripe Logo]  STRIPE                          │  │
│            │ │  │  Industry: Fintech    Tier: TIER1               │  │
│            │ │  │  ATS: Greenhouse      ID: stripe                │  │
│            │ │  │  Status: ● Active   Jobs: 520  [Edit] [Toggle] │  │
│            │ │  └────────────────────────────────────────────────┘  │
│            │ │                                                       │
│            │ │  ┌─ Tabs ─────────────────────────────────────────┐  │
│            │ │  │ [Jobs (520)]  [Scrape History]  [Referrers (8)]│  │
│            │ │  ├────────────────────────────────────────────────┤  │
│            │ │  │  Latest Jobs:                                  │  │
│            │ │  │  Senior Engineer   Remote  Full-time  Jan 20   │  │
│            │ │  │  Product Manager   NYC     Full-time  Jan 19   │  │
│            │ │  │  ...                                           │  │
│            │ │  └────────────────────────────────────────────────┘  │
└────────────┘ └───────────────────────────────────────────────────────┘
```

### 6.4 Scrape Operations Center

```
┌─ Sidebar ─┐ ┌───────────────────────────────────────────────────────┐
│            │ │  Admin / Scraper                            🔔  👤   │
│  (nav)     │ ├───────────────────────────────────────────────────────┤
│            │ │  ┌─ Health Overview ───────────────────────────────┐  │
│            │ │  │  Success Rate: 94%    Jobs (24h): 1,240        │  │
│            │ │  │  Active Companies: 6  Last Run: 2:15 AM        │  │
│            │ │  │                     [Scrape All Companies]      │  │
│            │ │  └────────────────────────────────────────────────┘  │
│            │ │                                                       │
│            │ │  ┌─ Company Status ────────────────────────────────┐  │
│            │ │  │  COMPANY     LAST SCRAPE    STATUS   JOBS  ACT │  │
│            │ │  │  ──────────────────────────────────────────────│  │
│            │ │  │  Stripe      2:15 AM today  ● OK     520  [↻] │  │
│            │ │  │  Notion      2:16 AM today  ● OK     180  [↻] │  │
│            │ │  │  Figma       2:17 AM today  ⚠ Warn   145  [↻] │  │
│            │ │  │  Linear      2:18 AM today  ● OK      89  [↻] │  │
│            │ │  │  Vercel      FAILED 6h ago  🔴 Fail   0   [↻] │  │
│            │ │  └────────────────────────────────────────────────┘  │
│            │ │                                                       │
│            │ │  ┌─ Recent Logs ──────────────────────────────────┐  │
│            │ │  │  Feb 21 2:15 AM  Stripe  SUCCESS  520 jobs    │  │
│            │ │  │  Feb 21 2:16 AM  Notion  SUCCESS  180 jobs    │  │
│            │ │  │  Feb 21 2:17 AM  Figma   PARTIAL  145 jobs    │  │
│            │ │  │                              [View All Logs →] │  │
│            │ │  └────────────────────────────────────────────────┘  │
└────────────┘ └───────────────────────────────────────────────────────┘
```

---

## 7. Interaction Patterns

### 7.1 Loading States

| Context | Pattern |
|---------|---------|
| Page load | Skeleton screens (shimmer) matching content layout |
| Table data | Skeleton rows (3-5 rows) |
| KPI cards | Skeleton with shimmer |
| Chart loading | Placeholder with pulse animation |
| Action in progress | Button shows spinner, disables |

### 7.2 Empty States

| Context | Design |
|---------|--------|
| Empty table (no data) | Centered illustration + "No {entities} found" + primary action CTA |
| Empty table (filtered) | "No results match your filters" + "Clear Filters" button |
| Empty chart | Dashed border container + "No data for this period" |

### 7.3 Destructive Actions

All destructive actions follow this pattern:
1. User clicks destructive button (red text or red background)
2. Confirmation modal appears with clear description of consequences
3. For critical actions: require typing entity name (e.g., "DELETE" or user email)
4. On confirm: action executed, success toast shown
5. On cancel: modal closes, no action taken

### 7.4 Toast Notifications

| Type | Color | Duration | Example |
|------|-------|----------|---------|
| Success | Green border-left | 4 seconds | "Referrer verified successfully" |
| Error | Red border-left | 8 seconds (sticky) | "Failed to trigger scrape: 403" |
| Info | Blue border-left | 4 seconds | "Company updated" |
| Warning | Amber border-left | 6 seconds | "Domain has 23 affected users" |

Position: bottom-right, stacking. Max 3 visible.

### 7.5 Search Behavior

- **Global search** (Cmd+K): Opens command palette for navigating anywhere in admin
- **Table search**: Debounced (300ms), searches name/email/title depending on context
- **URL sync**: Search query always reflected in URL for shareability

### 7.6 Transitions

| Element | Transition |
|---------|-----------|
| Sidebar collapse/expand | `width 200ms ease` |
| Table row hover | `background-color 150ms ease` |
| Modal open/close | `opacity 200ms, transform 200ms` |
| Badge color change | `all 200ms ease` |
| Page transitions | Instant (no page transition animation for admin) |
| Sidebar nav active state | `background-color 150ms, color 150ms` |

---

## 8. Responsive Design

### 8.1 Desktop (>= 1280px)

- Full sidebar expanded (240px)
- Content area: full width with max-width 1280px
- Tables show all columns
- KPI cards in 5-column grid
- Charts at full size

### 8.2 Tablet (768–1279px)

- Sidebar collapsed to icons (64px) at 1024px, overlay at 768px
- Content area fills remaining space
- Tables: hide least important columns (last login, domain)
- KPI cards in 3-column grid
- Charts: slightly smaller

### 8.3 Mobile (< 768px)

- Sidebar: hamburger menu (slide-over drawer)
- Content: full width, 16px padding
- Tables: stack cards instead of rows (card layout)
- KPI cards: 2-column grid or vertical stack
- Actions: full-width buttons
- Charts: simplified (no legends, tooltip-only data)
- Quick Actions: horizontal scroll

---

## 9. Accessibility

| Requirement | Implementation |
|-------------|----------------|
| **Keyboard navigation** | All interactive elements reachable via Tab; sidebar navigable with arrow keys |
| **Focus indicators** | `ring-2 ring-signal ring-offset-2` on all focusable elements |
| **Screen readers** | Tables use `scope="col"` / `scope="row"`, badges have `aria-label` |
| **Color contrast** | All text meets WCAG 2.1 AA (4.5:1 for body, 3:1 for large text) |
| **Skip links** | "Skip to main content" link for keyboard users |
| **Reduced motion** | `prefers-reduced-motion: reduce` disables transitions |
| **Alt text** | All images (company logos) have descriptive alt text |

---

## 10. Icon Reference

All icons use **Lucide React** (consistent with EasyResume & NeatBoard).

| Module | Icon |
|--------|------|
| Dashboard | `LayoutDashboard` |
| Users | `Users` |
| Companies | `Building2` |
| Jobs | `Briefcase` |
| Referrers | `UserCheck` |
| Scraper | `RefreshCw` |
| Finance | `DollarSign` |
| Domains | `Globe` |
| Settings | `Settings` |
| Back to EasyResume | `FileText` |
| Back to NeatBoard | `Kanban` |
| Notifications | `Bell` |
| Search | `Search` |
| Admin toggle | `Shield` |

---

## 11. Pre-Delivery Checklist

- [ ] No emojis as icons (use Lucide React SVG)
- [ ] `cursor-pointer` on all clickable elements (cards, rows, buttons)
- [ ] Hover states with smooth transitions (150–300ms)
- [ ] Light mode text contrast ≥ 4.5:1
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive at 375px, 768px, 1024px, 1440px
- [ ] No horizontal scroll at any breakpoint
- [ ] All tables have empty states
- [ ] All destructive actions have confirmation modals
- [ ] Sidebar brand matches "ADMIN PORTAL" not "ADMIN"

---

_Last updated: February 21, 2026_
