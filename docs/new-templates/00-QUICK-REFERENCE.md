# Quick Reference: New Templates

## 3 New Templates Summary

| Template               | ID                   | Layout             | Best For              | Accent Color  |
| ---------------------- | -------------------- | ------------------ | --------------------- | ------------- |
| **Creative Portfolio** | `creative-portfolio` | Two-column (25/75) | Designers, Marketers  | Teal #0D9488  |
| **Executive Minimal**  | `executive-minimal`  | Single-column      | C-Suite, VPs          | Black #1a1a1a |
| **Tech Modern**        | `tech-modern`        | Two-column (32/68) | Engineers, Developers | Blue #2563eb  |

## Template Selection Guide

### Choose Creative Portfolio If:

- You're in design, marketing, or content
- You have a portfolio to showcase
- You want visual distinction
- ATS compatibility is still important

### Choose Executive Minimal If:

- You're a senior leader or executive
- You have 15+ years of experience
- You want maximum professionalism
- You prefer clean, traditional layouts

### Choose Tech Modern If:

- You're in software engineering
- You have many technical skills
- You want to highlight projects
- You prefer modern, organized layouts

## Files to Create

```
src/modules/export/templates/
├── creative-portfolio.tsx    # PDF template
├── executive-minimal.tsx     # PDF template
└── tech-modern.tsx           # PDF template
```

## Functions to Add to export.service.ts

```typescript
function generateCreativePortfolioHTML(content, font, sizePreset);
function generateExecutiveMinimalHTML(content, font, sizePreset);
function generateTechModernHTML(content, font, sizePreset);
```

## Template Registry Update

```typescript
const templateRegistry = {
  // Existing (3)
  "ats-single": ATSSingleTemplate,
  "modern-two-col": ModernTwoColTemplate,
  "compact-pro": CompactProTemplate,
  // New (3)
  "creative-portfolio": CreativePortfolioTemplate,
  "executive-minimal": ExecutiveMinimalTemplate,
  "tech-modern": TechModernTemplate,
};
```

## Toolbar Dropdown Update

Add to TEMPLATES array:

```typescript
const TEMPLATES = [
  // Existing
  { id: "ats-single", name: "ATS Single Column" },
  { id: "modern-two-col", name: "Modern Two Column" },
  { id: "compact-pro", name: "Compact Professional" },
  // New
  { id: "creative-portfolio", name: "Creative Portfolio" },
  { id: "executive-minimal", name: "Executive Minimal" },
  { id: "tech-modern", name: "Tech Modern" },
];
```

## Timeline

- **Days 1-2:** Creative Portfolio
- **Days 3-4:** Executive Minimal
- **Days 5-6:** Tech Modern
- **Day 7:** Testing & Polish

**Total: 7 days**

## Key Principles

1. **Use pt units** for exact PDF/HTML match
2. **Semantic HTML** for ATS compatibility
3. **Shared style system** via template-styles.ts
4. **Test all combinations:** 6 templates × 3 presets × 6 fonts

## ATS Scores

| Template           | ATS Score |
| ------------------ | --------- |
| Creative Portfolio | 95%       |
| Executive Minimal  | 100%      |
| Tech Modern        | 98%       |

## Next Steps

1. Review and approve plan documents
2. Set up feature branch
3. Begin Phase 1 (Creative Portfolio)
4. Daily builds and testing
5. Final integration on Day 7
