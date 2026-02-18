export type FontOption =
  | "times"
  | "arial"
  | "georgia"
  | "calibri"
  | "helvetica"
  | "garamond";

export type SizePreset = "compact" | "standard" | "comfortable";

export type TemplateId =
  | "ats-single"
  | "modern-two-col"
  | "compact-pro"
  | "creative-portfolio"
  | "executive-minimal"
  | "tech-modern";

export const PAGE = {
  width: 210, // mm
  height: 297, // mm
  paddingTop: 12, // mm
  paddingBottom: 12,
  paddingLeft: 12,
  paddingRight: 12,
  get contentWidth() {
    return this.width - this.paddingLeft - this.paddingRight;
  },
  get contentHeight() {
    return this.height - this.paddingTop - this.paddingBottom;
  },
} as const;

export const FONTS: Record<
  FontOption,
  { pdf: string; web: string; label: string }
> = {
  times: {
    pdf: "Times-Roman",
    web: "'Times New Roman', Times, Georgia, serif",
    label: "Times New Roman",
  },
  arial: {
    pdf: "Helvetica",
    web: "Arial, Helvetica, sans-serif",
    label: "Arial",
  },
  georgia: {
    pdf: "Times-Roman",
    web: "Georgia, 'Times New Roman', serif",
    label: "Georgia",
  },
  calibri: {
    pdf: "Helvetica",
    web: "Calibri, Arial, Helvetica, sans-serif",
    label: "Calibri",
  },
  helvetica: {
    pdf: "Helvetica",
    web: "Helvetica, Arial, sans-serif",
    label: "Helvetica",
  },
  garamond: {
    pdf: "Times-Roman",
    web: "Garamond, Georgia, serif",
    label: "Garamond",
  },
};

export const COLORS = {
  text: "#000000",
  textSecondary: "#666666",
  textTertiary: "#444444",
  accent: "#2563eb",
  border: "#666666",
  borderLight: "#cccccc",
  sidebarBg: "#f5f5f5",
  link: "#2563eb",
} as const;

// ALL sizes are in POINTS (pt) - 1pt = 1/72 inch
// This matches PDF units exactly
export const TEMPLATE_SIZES: Record<
  TemplateId,
  {
    name: number;
    sectionTitle: number;
    body: number;
    contact: number;
    bullet: number;
    small: number;
    lineHeight: number;
  }
> = {
  "ats-single": {
    name: 24,
    sectionTitle: 14,
    body: 11,
    contact: 11,
    bullet: 10,
    small: 10,
    lineHeight: 1.3,
  },
  "modern-two-col": {
    name: 18,
    sectionTitle: 11,
    body: 10,
    contact: 9,
    bullet: 9,
    small: 9,
    lineHeight: 1.3,
  },
  "compact-pro": {
    name: 18,
    sectionTitle: 11,
    body: 9,
    contact: 9,
    bullet: 9,
    small: 9,
    lineHeight: 1.3,
  },
  "creative-portfolio": {
    name: 26,
    sectionTitle: 13,
    body: 10,
    contact: 9,
    bullet: 9,
    small: 8,
    lineHeight: 1.4,
  },
  "executive-minimal": {
    name: 28,
    sectionTitle: 14,
    body: 11,
    contact: 10,
    bullet: 10,
    small: 9,
    lineHeight: 1.35,
  },
  "tech-modern": {
    name: 22,
    sectionTitle: 12,
    body: 10,
    contact: 9,
    bullet: 9,
    small: 8,
    lineHeight: 1.3,
  },
};

// Scale factors for size presets
export const PRESET_SCALE: Record<SizePreset, number> = {
  compact: 0.9,
  standard: 1.0,
  comfortable: 1.1,
};

// Spacing is in POINTS for consistency
export const SPACING = {
  "ats-single": {
    headerPaddingBottom: 6,
    headerMarginBottom: 2,
    sectionMarginTop: 4,
    sectionMarginBottom: 4,
    itemMarginBottom: 5,
    bulletMarginBottom: 1,
    bulletPaddingLeft: 15,
  },
  "modern-two-col": {
    sidebarPadding: 12, // mm, converted separately
    mainPadding: 12, // mm
    sectionMarginTop: 10,
    sectionMarginBottom: 6,
    itemMarginBottom: 8,
    bulletPaddingLeft: 10,
  },
  "compact-pro": {
    headerPaddingBottom: 4,
    headerMarginBottom: 6,
    sectionMarginTop: 8,
    sectionMarginBottom: 6,
    itemMarginBottom: 6,
    bulletPaddingLeft: 12,
    gridGap: 12,
    dateColWidth: 85,
  },
  "creative-portfolio": {
    sidebarPadding: 15, // mm
    mainPadding: 15, // mm
    sectionMarginTop: 12,
    sectionMarginBottom: 8,
    itemMarginBottom: 10,
    bulletPaddingLeft: 12,
    sidebarWidth: 25, // percentage
  },
  "executive-minimal": {
    headerPadding: 20,
    sectionMarginTop: 16,
    sectionMarginBottom: 12,
    itemMarginBottom: 14,
    bulletPaddingLeft: 15,
    paragraphSpacing: 8,
    competenciesGap: 12,
  },
  "tech-modern": {
    sidebarPadding: 12, // mm
    mainPadding: 15, // mm
    sectionMarginTop: 10,
    sectionMarginBottom: 6,
    itemMarginBottom: 8,
    bulletPaddingLeft: 10,
    skillGap: 4,
    sidebarWidth: 32, // percentage
  },
} as const;

// Calculate effective sizes by applying preset scale to template sizes
export function getEffectiveSizes(
  templateId: TemplateId,
  preset: SizePreset = "standard",
) {
  const base = TEMPLATE_SIZES[templateId];
  const scale = PRESET_SCALE[preset];

  return {
    name: Math.round(base.name * scale),
    sectionTitle: Math.round(base.sectionTitle * scale),
    body: Math.round(base.body * scale),
    contact: Math.round(base.contact * scale),
    bullet: Math.round(base.bullet * scale),
    small: Math.round(base.small * scale),
    lineHeight: base.lineHeight,
  };
}

// Convert mm to points (1mm = 2.83465pt)
export function mmToPt(mm: number): number {
  return mm * 2.83465;
}

// Convert points to mm
export function ptToMm(pt: number): number {
  return pt / 2.83465;
}

// For preview: convert mm to pixels at 96 DPI (1mm = 3.7795px at 96 DPI)
export function mmToPx(mm: number): number {
  return mm * 3.7795275591;
}

// For preview: convert points to pixels (1pt = 1.333px at 96 DPI)
export function ptToPx(pt: number): number {
  return pt * 1.333333;
}

export const DEFAULT_STYLE = {
  font: "times" as FontOption,
  sizePreset: "standard" as SizePreset,
};

export const FONT_OPTIONS: Array<{ value: FontOption; label: string }> = [
  { value: "times", label: "Times New Roman" },
  { value: "arial", label: "Arial" },
  { value: "georgia", label: "Georgia" },
  { value: "calibri", label: "Calibri" },
  { value: "helvetica", label: "Helvetica" },
  { value: "garamond", label: "Garamond" },
];

export const SIZE_PRESET_OPTIONS: Array<{
  value: SizePreset;
  label: string;
  description: string;
}> = [
  {
    value: "compact",
    label: "Compact",
    description: "More content, smaller text",
  },
  { value: "standard", label: "Standard", description: "Balanced readability" },
  {
    value: "comfortable",
    label: "Comfortable",
    description: "Larger text, easier reading",
  },
];
