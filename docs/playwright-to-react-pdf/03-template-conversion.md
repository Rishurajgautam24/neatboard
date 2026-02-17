# Template Conversion Reference

## Current Templates → React PDF Components

This document maps each existing HTML/CSS template in `generateResumeHTML()` to its React PDF component equivalent, with exact style translations.

---

## 1. `ats-single` — ATS Single Column

### Current HTML Structure (lines 70–220 of export.service.ts)

```
┌──────────────────────────────────┐
│         YOUR NAME (centered)     │
│   email | phone | location       │ ← .header
├──────────────────────────────────┤  ← border-bottom: 2px solid #000
│ EXPERIENCE                       │ ← .section-title (border-bottom: 1px solid #666)
│ Software Engineer    Jan–Present │ ← .item-header (flex, space-between)
│ Company Name                     │ ← .company
│ • Bullet point 1                 │ ← <ul><li>
│ • Bullet point 2                 │
├──────────────────────────────────┤
│ EDUCATION                        │
│ ...                              │
└──────────────────────────────────┘
```

### React PDF Equivalent

```tsx
const styles = StyleSheet.create({
  page: {
    padding: '20mm',
    fontFamily: 'Times-Roman',                    // ≈ Georgia
    fontSize: 11,
  },
  header: {
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    paddingBottom: 15,
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  contact: { fontSize: 11 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#666',
    paddingBottom: 3,
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  role: { fontWeight: 'bold' },
  date: { fontSize: 10, color: '#666' },
  company: { fontSize: 11 },
  bullet: {
    flexDirection: 'row',
    fontSize: 10,
    marginBottom: 2,
    paddingLeft: 10,
  },
});
```

### Conversion Notes
- ✅ Straightforward — single column, no grid
- ⚠️ `<ul>/<li>` → manual `<Text>• text</Text>` with `paddingLeft`
- ⚠️ `font-family: Georgia` → use `Times-Roman` (built-in) or register Georgia font file

---

## 2. `modern-two-col` — Modern Two Column

### Current HTML Structure

```
┌─────────────┬────────────────────┐
│  SIDEBAR    │   MAIN             │
│  (1/3 width)│   (2/3 width)      │
│             │                    │
│  Name       │   ABOUT            │
│  Email      │   Summary text...  │
│  Phone      │                    │
│  Location   │   EXPERIENCE       │
│             │   Role     Dates   │
│  LINKS      │   Company          │
│  GitHub     │   • Bullet         │
│  LinkedIn   │                    │
│             │   EDUCATION        │
│  SKILLS     │   ...              │
│  Category   │                    │
│  skill, ... │                    │
└─────────────┴────────────────────┘
```

### The Grid → Flex Challenge

**Current CSS:**
```css
.container { display: grid; grid-template-columns: 1fr 2fr; gap: 30px; }
```

**React PDF (no grid support):**
```tsx
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',             // Replaces CSS Grid
  },
  sidebar: {
    width: '33%',                     // 1fr out of 3fr total
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  main: {
    width: '67%',                     // 2fr out of 3fr total
    paddingLeft: 30,                   // gap: 30px equivalent
    padding: 15,
  },
});
```

### Content Routing

In the current HTML, content is split:
- **Sidebar:** personal info, links, skills sections
- **Main:** summary, experience, education, projects

```tsx
const sidebarSections = sections.filter(s => s.visible && s.type === 'skills');
const mainSections = sections.filter(s => s.visible && s.type !== 'skills');
```

### Conversion Notes
- ⚠️ **Grid → Flex** is the main challenge
- ⚠️ Sidebar background: use `backgroundColor` on `<View>`
- ⚠️ `color: #2563eb` (blue accent for h1 and section titles)
- ✅ Links: `<Link src={url}>{label}</Link>` — clickable in PDF

---

## 3. `compact-pro` — Compact Professional

### Current HTML Structure

```
┌──────────────────────────────────┐
│ NAME                   email     │
│ Summary...            phone     │ ← .header (flex, space-between)
│                       location  │
├══════════════════════════════════┤  ← border-bottom: 2px solid #333
│ EXPERIENCE                       │ ← .section-title (uppercase, border-bottom: 1px solid #ccc)
│ Jan 2023 │ Software Engineer     │ ← .item-grid (grid: 80px 1fr)
│ –Present │ Company, Location     │
│          │ • Bullet point        │
│──────────│───────────────────────│
│ SKILLS                           │
│ Category: skill, skill, skill    │ ← inline, no grid
└──────────────────────────────────┘
```

### The Grid → Flex Challenge

**Current CSS:**
```css
.item-grid { display: grid; grid-template-columns: 80px 1fr; gap: 10px; }
```

**React PDF:**
```tsx
const styles = StyleSheet.create({
  itemGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  dateCol: {
    width: 80,                         // Fixed 80px column
    textAlign: 'right',
    fontSize: 9,
    color: '#666',
  },
  contentCol: {
    flex: 1,                           // Fill remaining space
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 2,
    marginBottom: 8,
  },
});
```

### Compact Header

The header is two-column too:

```tsx
<View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 2, borderBottomColor: '#333' }}>
  <View>
    <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{personal.name}</Text>
    {personal.summary && <Text style={{ fontSize: 9, color: '#666' }}>{personal.summary}</Text>}
  </View>
  <View style={{ textAlign: 'right', fontSize: 9 }}>
    <Text>{personal.email}</Text>
    <Text>{personal.phone}</Text>
    <Text>{personal.location}</Text>
  </View>
</View>
```

### Conversion Notes
- ⚠️ `display: grid` → `flexDirection: 'row'` with fixed-width date column
- ⚠️ `text-transform: uppercase` → supported ✅
- ⚠️ `font-family: Helvetica` → built-in ✅ (no font registration needed)
- ⚠️ Skills section is inline (`Category: skill, skill`) — easy with `<Text>`
- ✅ Most compact template, conversion is moderate effort

---

## CSS Property Support Matrix

| CSS Property | React PDF Support | Notes |
|---|---|---|
| `display: flex` | ✅ Default | All `<View>` are flex containers |
| `display: grid` | ❌ | Convert to nested flex |
| `flexDirection` | ✅ | `row`, `column` |
| `justifyContent` | ✅ | All values |
| `alignItems` | ✅ | All values |
| `padding` / `margin` | ✅ | Supports shorthand and individual |
| `border` | ✅ | Use `borderWidth`, `borderColor`, etc. |
| `backgroundColor` | ✅ | |
| `color` | ✅ | |
| `fontSize` | ✅ | In points, not pixels |
| `fontWeight` | ✅ | `bold`, `normal`, numeric |
| `fontStyle` | ✅ | `italic`, `normal` |
| `textAlign` | ✅ | `left`, `center`, `right` |
| `textTransform` | ✅ | `uppercase`, `lowercase` |
| `textDecoration` | ✅ | `underline`, `line-through` |
| `width` / `height` | ✅ | Px, %, `auto` |
| `flex` | ✅ | `flex: 1`, etc. |
| `gap` | ✅ | Since v3.0 |
| `position: absolute` | ✅ | For watermarks/overlays |
| `opacity` | ✅ | |
| `overflow: hidden` | ✅ | |
| `list-style` | ❌ | Manual bullets `<Text>•</Text>` |
| `<a href>` | ✅ | `<Link src={url}>` — clickable |

---

## Item Type → Component Mapping

| `SectionItem.type` | Component | Complexity |
|---|---|---|
| `experience` | `<ExperienceItem />` | Medium — role/company/dates/bullets |
| `education` | `<EducationItem />` | Low — degree/institution/dates/GPA |
| `skills` | `<SkillsItem />` | Low — category + comma-joined list |
| `projects` | `<ProjectItem />` | Medium — name/description/techStack/bullets |
| `certifications` | `<CertificationItem />` | Low — name/issuer/date/url |
| `custom` | `<CustomItem />` | Low — title + content text |

### Shared Item Components

These components are template-agnostic and used across all templates:

```tsx
// Bullet list (shared)
const BulletList = ({ bullets }: { bullets: string[] }) => (
  <View>
    {bullets.map((text, i) => (
      <View key={i} style={{ flexDirection: 'row', marginBottom: 2, paddingLeft: 10 }}>
        <Text style={{ width: 8 }}>•</Text>
        <Text style={{ flex: 1 }}>{text}</Text>
      </View>
    ))}
  </View>
);

// Date range (shared)
const DateRange = ({ start, end, style }: { start: string; end: string; style?: any }) => (
  <Text style={style}>{start} – {end || 'Present'}</Text>
);
```
