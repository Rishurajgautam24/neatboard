import React from "react";
import { pdf } from "@react-pdf/renderer";
import type {
  ResumeContent,
  ExperienceItem,
  EducationItem,
  SkillsItem,
  ProjectsItem,
  CertificationsItem,
  CustomItem,
} from "@/types/resume";
import { prisma } from "@/lib/db";
import { ATSSingleTemplate } from "./templates/ats-single";
import { ModernTwoColTemplate } from "./templates/modern-two-col";
import { CompactProTemplate } from "./templates/compact-pro";
import { CreativePortfolioTemplate } from "./templates/creative-portfolio";
import { ExecutiveMinimalTemplate } from "./templates/executive-minimal";
import { TechModernTemplate } from "./templates/tech-modern";
import {
  PAGE,
  FONTS,
  COLORS,
  getEffectiveSizes,
  SPACING,
  mmToPt,
  type FontOption,
  type SizePreset,
  type TemplateId,
  DEFAULT_STYLE,
} from "@/lib/template-styles";
import { highlightKeywords } from "@/lib/highlight-text";
import { renderMarkdownToHTML } from "@/lib/parse-markdown";

export interface HighlightOptions {
  highlightKeywords: string[];
  showHighlights: boolean;
}

function hl(text: string, keywords: string[]): string {
  if (!text) return "";

  let result = renderMarkdownToHTML(text);

  if (keywords.length > 0) {
    result = highlightKeywords(result, keywords, { highlightColor: "#fef08a" });
  }

  return result;
}

const templateRegistry: Record<string, React.FC<{ content: ResumeContent }>> = {
  "ats-single": ATSSingleTemplate,
  "modern-two-col": ModernTwoColTemplate,
  "compact-pro": CompactProTemplate,
  "creative-portfolio": CreativePortfolioTemplate,
  "executive-minimal": ExecutiveMinimalTemplate,
  "tech-modern": TechModernTemplate,
};

export async function exportToPDF(
  versionId: string,
  userId: string,
): Promise<ArrayBuffer> {
  const version = await prisma.resumeVersion.findFirst({
    where: {
      id: versionId,
      resume: {
        userId,
      },
    },
    include: {
      resume: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!version) {
    throw new Error("Version not found or unauthorized");
  }

  const content = version.content as unknown as ResumeContent;

  if (!content.style) {
    content.style = {
      font: DEFAULT_STYLE.font,
      sizePreset: DEFAULT_STYLE.sizePreset,
    };
  }

  const TemplateComponent =
    templateRegistry[version.templateId] || templateRegistry["ats-single"];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfBlob = await pdf(
    React.createElement(TemplateComponent, { content }) as any,
  ).toBlob();

  return await pdfBlob.arrayBuffer();
}

function renderItemHTML(
  item: ResumeContent["sections"][0]["items"][0],
  keywords: string[] = [],
): string {
  if (item.type === "experience") {
    const it = item as ExperienceItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${hl(it.role, keywords)}</span>
          <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
        </div>
        <div class="company">${hl(it.company, keywords)}${it.location ? `, ${it.location}` : ""}</div>
        ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  }
  if (item.type === "education") {
    const it = item as EducationItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${hl(it.degree, keywords)}</span>
          <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
        </div>
        <div class="company">${hl(it.institution, keywords)}${it.location ? `, ${it.location}` : ""}${it.gpa ? ` • GPA: ${it.gpa}` : ""}</div>
        ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  }
  if (item.type === "skills") {
    const it = item as SkillsItem;
    return `<div class="skills-row"><span class="skills-category">${hl(it.category, keywords)}: </span>${it.skills.map((s) => hl(s, keywords)).join(", ")}</div>`;
  }
  if (item.type === "projects") {
    const it = item as ProjectsItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${hl(it.name, keywords)}</span>
          ${it.url ? `<a href="${it.url}" class="link" target="_blank">View Project</a>` : ""}
        </div>
        ${it.description ? `<div class="description">${hl(it.description, keywords)}</div>` : ""}
        ${it.techStack?.length ? `<div class="tech">Tech: ${it.techStack.map((t) => hl(t, keywords)).join(", ")}</div>` : ""}
        ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  }
  if (item.type === "certifications") {
    const it = item as CertificationsItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${hl(it.name, keywords)}</span>
          <span class="date">${it.date}</span>
        </div>
        <div class="company">${hl(it.issuer, keywords)}</div>
        ${it.url ? `<a href="${it.url}" class="link" target="_blank">View Certificate</a>` : ""}
      </div>
    `;
  }
  if (item.type === "custom") {
    const it = item as CustomItem;
    return `
      <div class="item">
        <span class="role">${hl(it.title, keywords)}</span>
        <div class="content">${hl(it.content, keywords)}</div>
      </div>
    `;
  }
  return "";
}

function generateATSSingleHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
  keywords: string[] = [],
): string {
  const { personal, sections } = content;
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("ats-single", sizePreset);
  const spacing = SPACING["ats-single"];

  // All measurements in POINTS (pt) to match PDF exactly
  // 1pt = 1/72 inch - same unit as PDF
  const styles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontConfig.web};
      font-size: ${sizes.body}pt;
      color: ${COLORS.text};
      background: #fff;
      line-height: ${sizes.lineHeight};
    }
    .page {
      padding: ${mmToPt(PAGE.paddingTop)}pt ${mmToPt(PAGE.paddingRight)}pt ${mmToPt(PAGE.paddingBottom)}pt ${mmToPt(PAGE.paddingLeft)}pt;
    }
    .header {
      text-align: center;
      padding-bottom: ${spacing.headerPaddingBottom}pt;
      margin-bottom: ${spacing.headerMarginBottom}pt;
    }
    .name {
      font-size: ${sizes.name}pt;
      font-weight: bold;
      margin-bottom: 8pt;
    }
    .contact {
      font-size: ${sizes.contact}pt;
      margin-bottom: 3pt;
    }
    .links {
      font-size: ${sizes.contact}pt;
      margin-top: 3pt;
    }
    .link {
      color: ${COLORS.accent};
      text-decoration: none;
      font-size: ${sizes.small}pt;
    }
    .summary {
      font-size: ${sizes.small}pt;
      margin-top: 6pt;
      margin-bottom: 2pt;
      text-align: left;
      line-height: ${sizes.lineHeight};
    }
    .section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      border-bottom: 1pt solid ${COLORS.border};
      padding-bottom: 2pt;
      margin-bottom: ${spacing.sectionMarginBottom}pt;
      margin-top: ${spacing.sectionMarginTop}pt;
    }
    .item {
      margin-bottom: ${spacing.itemMarginBottom}pt;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .role {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .date {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
    }
    .company {
      font-size: ${sizes.body}pt;
      margin-bottom: 3pt;
    }
    .description {
      font-size: ${sizes.small}pt;
      margin-bottom: 3pt;
    }
    .tech {
      font-size: ${sizes.small - 1}pt;
      color: ${COLORS.textSecondary};
      margin-bottom: 3pt;
    }
    .content {
      font-size: ${sizes.small}pt;
      margin-top: 3pt;
    }
    ul {
      list-style: none;
      padding-left: ${spacing.bulletPaddingLeft}pt;
      margin: 3pt 0;
    }
    li {
      font-size: ${sizes.bullet}pt;
      margin-bottom: ${spacing.bulletMarginBottom}pt;
      position: relative;
      line-height: ${sizes.lineHeight};
    }
    li::before {
      content: "•";
      position: absolute;
      left: -12pt;
    }
    .skills-row {
      font-size: ${sizes.small}pt;
      margin-bottom: 8pt;
    }
    .skills-category {
      font-weight: bold;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4; margin: ${PAGE.paddingTop}mm; }
    }
  `;

  const sectionsHTML = sections
    .filter((s) => s.visible)
    .map((section) => {
      const itemsHTML = section.items
        .map((item) => renderItemHTML(item, keywords))
        .join("");
      return `
        <div>
          <div class="section-title">${section.title}</div>
          ${itemsHTML}
        </div>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <div class="name">${personal.name || "Your Name"}</div>
          <div class="contact">${[personal.email, personal.phone, personal.location].filter(Boolean).join(" • ")}</div>
          ${
            personal.links.length > 0
              ? `
            <div class="links">
              ${personal.links.map((link, i) => `<a href="${link.url}" class="link" target="_blank">${link.label}</a>${i < personal.links.length - 1 ? " <span>•</span> " : ""}`).join("")}
            </div>
          `
              : ""
          }
          ${personal.summary ? `<div class="summary">${hl(personal.summary, keywords)}</div>` : ""}
        </div>
        ${sectionsHTML}
      </div>
    </body>
    </html>
  `;
}

function generateModernTwoColHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
  keywords: string[] = [],
): string {
  const { personal, sections } = content;
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("modern-two-col", sizePreset);
  const spacing = SPACING["modern-two-col"];

  const styles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontConfig.web};
      font-size: ${sizes.body}pt;
      color: ${COLORS.text};
      background: #fff;
      line-height: ${sizes.lineHeight};
    }
    .page {
      padding: ${mmToPt(PAGE.paddingTop)}pt ${mmToPt(PAGE.paddingRight)}pt ${mmToPt(PAGE.paddingBottom)}pt ${mmToPt(PAGE.paddingLeft)}pt;
    }
    .container {
      display: flex;
      min-height: 100%;
    }
    .sidebar {
      width: 33%;
      background: ${COLORS.sidebarBg};
      padding-top: ${spacing.sidebarPadding}pt;
      padding-bottom: ${spacing.sidebarPadding}pt;
      padding-left: 10pt;
      padding-right: 10pt;
    }
    .main {
      width: 67%;
      padding-top: ${spacing.mainPadding}pt;
      padding-bottom: ${spacing.mainPadding}pt;
      padding-left: 15pt;
      padding-right: 10pt;
    }
    .sidebar-header {
      text-align: center;
      margin-bottom: 10pt;
    }
    .name {
      font-size: ${sizes.name}pt;
      font-weight: bold;
      color: ${COLORS.accent};
      margin-bottom: 4pt;
    }
    .sidebar-contact {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textSecondary};
      margin-bottom: 2pt;
    }
    .section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${COLORS.accent};
      margin-bottom: ${spacing.sectionMarginBottom}pt;
      margin-top: ${spacing.sectionMarginTop}pt;
    }
    .main-section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${COLORS.accent};
      margin-bottom: ${spacing.sectionMarginBottom}pt;
      margin-top: 8pt;
    }
    .link {
      font-size: ${sizes.small}pt;
      color: ${COLORS.accent};
      text-decoration: none;
      display: block;
      margin-bottom: 2pt;
    }
    .skills-category {
      font-size: ${sizes.small}pt;
      font-weight: bold;
      margin-bottom: 1pt;
    }
    .skills-list {
      font-size: ${sizes.small}pt;
      margin-bottom: 8pt;
      color: ${COLORS.textTertiary};
    }
    .about-text {
      font-size: ${sizes.body}pt;
      line-height: ${sizes.lineHeight};
      color: ${COLORS.textTertiary};
    }
    .item {
      margin-bottom: ${spacing.itemMarginBottom}pt;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .role {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .date {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
    }
    .company {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
      margin-bottom: 3pt;
    }
    ul {
      list-style: none;
      padding-left: ${spacing.bulletPaddingLeft}pt;
      margin: 3pt 0;
    }
    li {
      font-size: ${sizes.bullet}pt;
      margin-bottom: 1pt;
      position: relative;
      line-height: ${sizes.lineHeight};
    }
    li::before {
      content: "–";
      position: absolute;
      left: -10pt;
    }
    .project-description {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
      margin-bottom: 2pt;
      line-height: ${sizes.lineHeight};
    }
    .project-tech {
      font-size: ${sizes.small - 1}pt;
      color: ${COLORS.textSecondary};
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4; margin: ${PAGE.paddingTop}mm; }
    }
  `;

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const mainSections = sections.filter((s) => s.visible && s.type !== "skills");

  const sidebarHTML = `
    <div class="sidebar">
      <div class="sidebar-header">
        <div class="name">${personal.name || "Your Name"}</div>
        <div class="sidebar-contact">${personal.email || ""}</div>
        <div class="sidebar-contact">${personal.phone || ""}</div>
        <div class="sidebar-contact">${personal.location || ""}</div>
      </div>
      ${
        personal.links.length > 0
          ? `
        <div class="section-title">Links</div>
        ${personal.links.map((link) => `<a href="${link.url}" class="link" target="_blank">${link.label}</a>`).join("")}
      `
          : ""
      }
      ${sidebarSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as SkillsItem;
            return `<div class="skills-category">${hl(it.category, keywords)}</div><div class="skills-list">${it.skills.map((s) => hl(s, keywords)).join(", ")}</div>`;
          })
          .join("")}
      `,
        )
        .join("")}
    </div>
  `;

  const mainHTML = `
    <div class="main">
      ${
        personal.summary
          ? `
        <div style="margin-bottom: 10pt;">
          <div class="main-section-title">About</div>
          <div class="about-text">${hl(personal.summary, keywords)}</div>
        </div>
      `
          : ""
      }
      ${mainSections
        .map(
          (section) => `
        <div class="main-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            if (item.type === "experience") {
              const it = item as ExperienceItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.role, keywords)}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${hl(it.company, keywords)}</div>
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "education") {
              const it = item as EducationItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.degree, keywords)}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${hl(it.institution, keywords)}${it.location ? `, ${it.location}` : ""}</div>
                ${it.gpa ? `<div class="company">GPA: ${it.gpa}</div>` : ""}
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "projects") {
              const it = item as ProjectsItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.name, keywords)}</span>
                  ${it.url ? `<a href="${it.url}" class="link" target="_blank">View</a>` : ""}
                </div>
                ${it.description ? `<div class="project-description">${hl(it.description, keywords)}</div>` : ""}
                ${it.techStack?.length ? `<div class="project-tech">Tech: ${it.techStack.map((t) => hl(t, keywords)).join(", ")}</div>` : ""}
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "certifications") {
              const it = item as CertificationsItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.name, keywords)}</span>
                  <span class="date">${it.date}</span>
                </div>
                <div class="company">${hl(it.issuer, keywords)}</div>
                ${it.url ? `<a href="${it.url}" class="link" target="_blank">View Certificate</a>` : ""}
              </div>
            `;
            }
            if (item.type === "custom") {
              const it = item as CustomItem;
              return `
              <div class="item">
                <span class="role">${hl(it.title, keywords)}</span>
                <div style="font-size: ${sizes.small}pt; color: ${COLORS.textSecondary}; margin-top: 2pt;">${hl(it.content, keywords)}</div>
              </div>
            `;
            }
            return "";
          })
          .join("")}
      `,
        )
        .join("")}
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body>
      <div class="page">
        <div class="container">
          ${sidebarHTML}
          ${mainHTML}
        </div>
      </div>
    </body>
    </html>
  `;
}

function generateCompactProHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
  keywords: string[] = [],
): string {
  const { personal, sections } = content;
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("compact-pro", sizePreset);
  const spacing = SPACING["compact-pro"];

  const styles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontConfig.web};
      font-size: ${sizes.body}pt;
      color: ${COLORS.text};
      background: #fff;
      line-height: ${sizes.lineHeight};
    }
    .page {
      padding: ${mmToPt(PAGE.paddingTop)}pt ${mmToPt(PAGE.paddingRight)}pt ${mmToPt(PAGE.paddingBottom)}pt ${mmToPt(PAGE.paddingLeft)}pt;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: ${spacing.headerPaddingBottom}pt;
      margin-bottom: ${spacing.headerMarginBottom}pt;
    }
    .header-left {
      flex: 1;
      padding-right: 15pt;
    }
    .header-right {
      text-align: right;
      padding-top: 4pt;
    }
    .name {
      font-size: ${sizes.name}pt;
      font-weight: bold;
      margin-bottom: 4pt;
    }
    .summary {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
      margin-top: 6pt;
      line-height: ${sizes.lineHeight};
    }
    .contact-info {
      font-size: ${sizes.contact}pt;
      margin-bottom: 2pt;
      color: ${COLORS.textTertiary};
    }
    .link {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.accent};
      text-decoration: none;
      display: block;
      margin-bottom: 2pt;
    }
    .section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      text-transform: uppercase;
      border-bottom: 1pt solid ${COLORS.borderLight};
      padding-bottom: 2pt;
      margin-bottom: ${spacing.sectionMarginBottom}pt;
      margin-top: ${spacing.sectionMarginTop}pt;
    }
    .item {
      margin-bottom: ${spacing.itemMarginBottom}pt;
    }
    .item-grid {
      display: flex;
      gap: ${spacing.gridGap}pt;
    }
    .date-col {
      width: ${spacing.dateColWidth}pt;
      text-align: right;
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
      flex-shrink: 0;
    }
    .content-col {
      flex: 1;
    }
    .role {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .company {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textTertiary};
      margin-bottom: 2pt;
    }
    ul {
      list-style: none;
      padding-left: ${spacing.bulletPaddingLeft}pt;
      margin: 2pt 0;
    }
    li {
      font-size: ${sizes.bullet}pt;
      margin-bottom: 1pt;
      position: relative;
      line-height: ${sizes.lineHeight};
    }
    li::before {
      content: "•";
      position: absolute;
      left: -10pt;
    }
    .skills-category {
      width: ${spacing.dateColWidth}pt;
      text-align: right;
      font-weight: bold;
      font-size: ${sizes.small}pt;
    }
    .skills-list {
      flex: 1;
      font-size: ${sizes.small}pt;
    }
    .project-description {
      font-size: ${sizes.small}pt;
      line-height: ${sizes.lineHeight};
    }
    .project-tech {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
      margin-top: 2pt;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4; margin: ${PAGE.paddingTop}mm; }
    }
  `;

  const sectionsHTML = sections
    .filter((s) => s.visible)
    .map((section) => {
      const itemsHTML = section.items
        .map((item) => {
          if (item.type === "experience") {
            const it = item as ExperienceItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="date-col">${it.startDate} – ${it.endDate || "Present"}</div>
                  <div class="content-col">
                    <div class="role">${hl(it.role, keywords)}</div>
                    <div class="company">${hl(it.company, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}</div>
                    ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
                  </div>
                </div>
              </div>
            `;
          }
          if (item.type === "education") {
            const it = item as EducationItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="date-col">${it.startDate} – ${it.endDate || "Present"}</div>
                  <div class="content-col">
                    <div class="role">${hl(it.degree, keywords)}</div>
                    <div class="company">${hl(it.institution, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}</div>
                    ${it.gpa ? `<div style="font-size: ${sizes.small}pt; color: ${COLORS.textSecondary};">GPA: ${it.gpa}</div>` : ""}
                    ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
                  </div>
                </div>
              </div>
            `;
          }
          if (item.type === "skills") {
            const it = item as SkillsItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="skills-category">${hl(it.category, keywords)}</div>
                  <div class="skills-list">${it.skills.map((s) => hl(s, keywords)).join(", ")}</div>
                </div>
              </div>
            `;
          }
          if (item.type === "projects") {
            const it = item as ProjectsItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="date-col">${hl(it.name, keywords)}</div>
                  <div class="content-col">
                    ${it.description ? `<div class="project-description">${hl(it.description, keywords)}</div>` : ""}
                    ${it.techStack?.length ? `<div class="project-tech">| ${it.techStack.map((t) => hl(t, keywords)).join(", ")}</div>` : ""}
                    ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
                  </div>
                </div>
              </div>
            `;
          }
          if (item.type === "certifications") {
            const it = item as CertificationsItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="date-col">${it.date}</div>
                  <div class="content-col">
                    <div class="role">${hl(it.name, keywords)} - ${hl(it.issuer, keywords)}</div>
                    ${it.url ? `<a href="${it.url}" class="link" style="margin-top: 2pt;" target="_blank">View Certificate</a>` : ""}
                  </div>
                </div>
              </div>
            `;
          }
          if (item.type === "custom") {
            const it = item as CustomItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="skills-category">${hl(it.title, keywords)}</div>
                  <div class="skills-list">${hl(it.content, keywords)}</div>
                </div>
              </div>
            `;
          }
          return "";
        })
        .join("");

      return `
        <div>
          <div class="section-title">${section.title}</div>
          ${itemsHTML}
        </div>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <div class="header-left">
            <div class="name">${personal.name || "Your Name"}</div>
          ${personal.summary ? `<div class="summary">${hl(personal.summary, keywords)}</div>` : ""}
          </div>
          <div class="header-right">
            ${personal.email ? `<div class="contact-info">${personal.email}</div>` : ""}
            ${personal.phone ? `<div class="contact-info">${personal.phone}</div>` : ""}
            ${personal.location ? `<div class="contact-info">${personal.location}</div>` : ""}
            ${personal.links.map((link) => `<a href="${link.url}" class="link" target="_blank">${link.label}</a>`).join("")}
          </div>
        </div>
        ${sectionsHTML}
      </div>
    </body>
    </html>
  `;
}

function generateCreativePortfolioHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
  keywords: string[] = [],
): string {
  const { personal, sections } = content;
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("creative-portfolio", sizePreset);
  const CREATIVE_ACCENT = "#0D9488";

  const styles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontConfig.web};
      font-size: ${sizes.body}pt;
      color: ${COLORS.text};
      background: #fff;
      line-height: ${sizes.lineHeight};
    }
    .page {
      padding: ${mmToPt(PAGE.paddingTop)}pt ${mmToPt(PAGE.paddingRight)}pt ${mmToPt(PAGE.paddingBottom)}pt ${mmToPt(PAGE.paddingLeft)}pt;
    }
    .container {
      display: flex;
      min-height: 100%;
    }
    .sidebar {
      width: 30%;
      background: #f8fafc;
      padding: ${mmToPt(15)}pt 12pt;
      border-right: 2pt solid ${CREATIVE_ACCENT};
    }
    .main {
      width: 70%;
      padding: ${mmToPt(15)}pt 15pt ${mmToPt(15)}pt 15pt;
    }
    .sidebar-name {
      font-size: ${Math.min(sizes.name * 0.7, 18)}pt;
      font-weight: bold;
      color: ${CREATIVE_ACCENT};
      margin-bottom: 12pt;
      text-align: center;
    }
    .sidebar-section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${CREATIVE_ACCENT};
      margin-top: 12pt;
      margin-bottom: 6pt;
      border-bottom: 1pt solid ${CREATIVE_ACCENT};
      padding-bottom: 2pt;
    }
    .contact-item {
      font-size: ${sizes.contact}pt;
      margin-bottom: 4pt;
      color: ${COLORS.textSecondary};
    }
    .sidebar-link {
      font-size: ${sizes.small}pt;
      color: ${CREATIVE_ACCENT};
      text-decoration: none;
      display: block;
      margin-bottom: 3pt;
    }
    .skill-category {
      font-size: ${sizes.small}pt;
      font-weight: bold;
      margin-top: 6pt;
      margin-bottom: 2pt;
    }
    .skill-list {
      font-size: ${sizes.small - 1}pt;
      color: ${COLORS.textTertiary};
      margin-bottom: 4pt;
    }
    .cert-item {
      font-size: ${sizes.small}pt;
      margin-bottom: 3pt;
    }
    .main-summary {
      font-size: ${sizes.body}pt;
      line-height: ${sizes.lineHeight};
      margin-bottom: 12pt;
      color: ${COLORS.textTertiary};
      font-style: italic;
    }
    .main-section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${CREATIVE_ACCENT};
      margin-top: 10pt;
      margin-bottom: 6pt;
      border-bottom: 1pt solid ${CREATIVE_ACCENT};
      padding-bottom: 2pt;
    }
    .item {
      margin-bottom: 8pt;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .role {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .date {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
    }
    .company {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textTertiary};
      margin-bottom: 2pt;
    }
    .project-name {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .project-tech {
      font-size: ${sizes.small - 1}pt;
      color: ${COLORS.textSecondary};
      margin-top: 1pt;
      margin-bottom: 2pt;
    }
    ul {
      list-style: none;
      padding-left: 12pt;
      margin: 2pt 0;
    }
    li {
      font-size: ${sizes.bullet}pt;
      margin-bottom: 1pt;
      position: relative;
    }
    li::before {
      content: "•";
      position: absolute;
      left: -10pt;
      color: ${CREATIVE_ACCENT};
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4; margin: ${PAGE.paddingTop}mm; }
    }
  `;

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const certSections = sections.filter(
    (s) => s.visible && s.type === "certifications",
  );
  const mainSections = sections.filter(
    (s) => s.visible && s.type !== "skills" && s.type !== "certifications",
  );

  const sidebarHTML = `
    <div class="sidebar">
      <div class="sidebar-name">${personal.name || "Your Name"}</div>
      
      <div class="sidebar-section-title">Contact</div>
      ${personal.email ? `<div class="contact-item">${personal.email}</div>` : ""}
      ${personal.phone ? `<div class="contact-item">${personal.phone}</div>` : ""}
      ${personal.location ? `<div class="contact-item">${personal.location}</div>` : ""}
      
      ${
        personal.links.length > 0
          ? `
        <div class="sidebar-section-title">Links</div>
        ${personal.links.map((link) => `<a href="${link.url}" class="sidebar-link" target="_blank">${link.label}</a>`).join("")}
      `
          : ""
      }
      
      ${sidebarSections
        .map(
          (section) => `
        <div class="sidebar-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as SkillsItem;
            return `
            <div class="skill-category">${hl(it.category, keywords)}</div>
            <div class="skill-list">${it.skills.map((s) => hl(s, keywords)).join(" • ")}</div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}
      
      ${certSections
        .map(
          (section) => `
        <div class="sidebar-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as CertificationsItem;
            return `
            <div class="cert-item">
              <div style="font-weight: bold; font-size: 9pt;">${hl(it.name, keywords)}</div>
              <div style="font-size: 8pt; color: ${COLORS.textSecondary};">${hl(it.issuer, keywords)} • ${it.date}</div>
              ${it.url ? `<a href="${it.url}" style="font-size: 7pt; color: ${CREATIVE_ACCENT};" target="_blank">View Certificate</a>` : ""}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}
    </div>
  `;

  const mainHTML = `
    <div class="main">
      ${personal.summary ? `<div class="main-summary">${hl(personal.summary, keywords)}</div>` : ""}
      
      ${mainSections
        .map(
          (section) => `
        <div class="main-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            if (item.type === "experience") {
              const it = item as ExperienceItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.role, keywords)}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${hl(it.company, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}</div>
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "education") {
              const it = item as EducationItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.degree, keywords)}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${hl(it.institution, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}${it.gpa ? ` • GPA: ${it.gpa}` : ""}</div>
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li style="font-size: 9pt;">${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "projects") {
              const it = item as ProjectsItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="project-name">${hl(it.name, keywords)}</span>
                  ${it.url ? `<a href="${it.url}" style="font-size: 8pt; color: ${CREATIVE_ACCENT};" target="_blank">View</a>` : ""}
                </div>
                ${it.description ? `<div style="font-size: 9pt; margin-bottom: 1pt;">${hl(it.description, keywords)}</div>` : ""}
                ${it.techStack?.length ? `<div class="project-tech">${it.techStack.map((t) => hl(t, keywords)).join(" • ")}</div>` : ""}
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li style="font-size: 9pt;">${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "custom") {
              const it = item as CustomItem;
              return `
              <div class="item">
                <div style="font-weight: bold; font-size: 10pt;">${hl(it.title, keywords)}</div>
                <div style="font-size: 9pt; margin-top: 2pt;">${hl(it.content, keywords)}</div>
              </div>
            `;
            }
            return "";
          })
          .join("")}
      `,
        )
        .join("")}
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body>
      <div class="page">
        <div class="container">
          ${sidebarHTML}
          ${mainHTML}
        </div>
      </div>
    </body>
    </html>
  `;
}

function generateExecutiveMinimalHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
  keywords: string[] = [],
): string {
  const { personal, sections } = content;
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("executive-minimal", sizePreset);

  const styles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontConfig.web};
      font-size: ${sizes.body}pt;
      color: ${COLORS.text};
      background: #fff;
      line-height: ${sizes.lineHeight};
      padding: ${mmToPt(PAGE.paddingTop)}pt ${mmToPt(PAGE.paddingRight)}pt ${mmToPt(PAGE.paddingBottom)}pt ${mmToPt(PAGE.paddingLeft)}pt;
    }
    .header {
      text-align: center;
      padding-bottom: 20pt;
      margin-bottom: 16pt;
      border-bottom: 1pt solid ${COLORS.borderLight};
    }
    .name {
      font-size: ${sizes.name}pt;
      font-weight: bold;
      color: ${COLORS.text};
      margin-bottom: 10pt;
      letter-spacing: 1pt;
    }
    .title {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textSecondary};
      font-style: italic;
      margin-bottom: 8pt;
    }
    .contact-text {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textTertiary};
      margin-bottom: 2pt;
    }
    .links-row {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 4pt;
    }
    .contact-item {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textTertiary};
    }
    .link {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textTertiary};
      text-decoration: none;
    }
    .section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${COLORS.text};
      margin-top: 16pt;
      margin-bottom: 10pt;
      text-transform: uppercase;
      letter-spacing: 1.5pt;
    }
    .summary {
      font-size: ${sizes.body}pt;
      line-height: ${sizes.lineHeight};
      color: ${COLORS.textTertiary};
      margin-bottom: 12pt;
      text-align: justify;
    }
    .competencies {
      display: flex;
      flex-wrap: wrap;
      gap: 8pt;
      margin-bottom: 12pt;
    }
    .competency {
      font-size: ${sizes.small}pt;
      background: #f5f5f5;
      padding: 3pt 8pt;
    }
    .item {
      margin-bottom: 14pt;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 2pt;
    }
    .role {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .date {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
    }
    .company {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textTertiary};
      margin-bottom: 4pt;
    }
    ul {
      list-style: none;
      padding-left: 15pt;
      margin: 4pt 0;
    }
    li {
      font-size: ${sizes.bullet}pt;
      margin-bottom: 2pt;
      position: relative;
    }
    li::before {
      content: "•";
      position: absolute;
      left: -10pt;
      color: ${COLORS.textSecondary};
    }
    .education-item {
      margin-bottom: 8pt;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4; margin: ${PAGE.paddingTop}mm; }
    }
  `;

  const experienceSections = sections.filter(
    (s) => s.visible && s.type === "experience",
  );
  const educationSections = sections.filter(
    (s) => s.visible && s.type === "education",
  );
  const projectSections = sections.filter(
    (s) => s.visible && s.type === "projects",
  );
  const skillsSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const certSections = sections.filter(
    (s) => s.visible && s.type === "certifications",
  );
  const customSections = sections.filter(
    (s) => s.visible && s.type === "custom",
  );

  const allSkills: string[] = [];
  skillsSections.forEach((section) => {
    section.items.forEach((item) => {
      const skillItem = item as SkillsItem;
      allSkills.push(...skillItem.skills);
    });
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body>
      <div class="header">
        <div class="name">${personal.name || "Your Name"}</div>
        <div class="contact-row">
          ${personal.email ? `<div class="contact-item">${personal.email}</div>` : ""}
          ${personal.phone ? `<div class="contact-item">${personal.phone}</div>` : ""}
          ${personal.location ? `<div class="contact-item">${personal.location}</div>` : ""}
        </div>
        ${
          personal.links.length > 0
            ? `
          <div class="contact-row" style="margin-top: 4pt;">
            ${personal.links.map((link, i) => `<a href="${link.url}" class="link" target="_blank">${link.label}</a>${i < personal.links.length - 1 ? '<span style="margin: 0 6pt; color: ' + COLORS.textTertiary + ';">•</span>' : ""}`).join("")}
          </div>
        `
            : ""
        }
      </div>

      ${
        personal.summary
          ? `
        <div class="section-title">Executive Summary</div>
        <div class="summary">${hl(personal.summary, keywords)}</div>
      `
          : ""
      }

      ${
        allSkills.length > 0
          ? `
        <div class="section-title">Core Competencies</div>
        <div class="competencies">
          ${allSkills
            .slice(0, 12)
            .map(
              (skill) => `<div class="competency">${hl(skill, keywords)}</div>`,
            )
            .join("")}
        </div>
      `
          : ""
      }

      ${experienceSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as ExperienceItem;
            return `
            <div class="item">
              <div class="item-header">
                <span class="role">${hl(it.role, keywords)}</span>
                <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
              </div>
              <div class="company">${hl(it.company, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}</div>
              ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}

      ${projectSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as ProjectsItem;
            return `
            <div class="item" style="margin-bottom: 10pt; padding-left: 8pt; border-left: 1pt solid ${COLORS.borderLight};">
              <div class="item-header">
                <span class="role">${hl(it.name, keywords)}</span>
                ${it.url ? `<a href="${it.url}" style="font-size: 8pt; color: ${COLORS.textSecondary}; text-decoration: none;" target="_blank">View</a>` : ""}
              </div>
              ${it.techStack?.length ? `<div style="font-size: ${sizes.small - 1}pt; color: ${COLORS.textSecondary}; margin-top: 2pt; margin-bottom: 2pt;">${it.techStack.map((t) => hl(t, keywords)).join(" • ")}</div>` : ""}
              ${it.description ? `<div style="font-size: 9pt; margin-bottom: 2pt;">${hl(it.description, keywords)}</div>` : ""}
              ${it.bullets?.length ? `<ul style="list-style: none; padding-left: 10pt; margin: 2pt 0;">${it.bullets.map((b) => `<li style="font-size: 9pt; margin-bottom: 1pt; position: relative; padding-left: 8pt;"><span style="position: absolute; left: 0; color: ${COLORS.textSecondary};">•</span>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}

      ${educationSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as EducationItem;
            return `
            <div class="education-item">
              <div class="item-header">
                <span class="role">${hl(it.degree, keywords)}</span>
                <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
              </div>
              <div class="company">${hl(it.institution, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}${it.gpa ? ` • GPA: ${it.gpa}` : ""}</div>
              ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li style="font-size: 9pt;">${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}

      ${certSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as CertificationsItem;
            return `
            <div class="education-item">
              <div class="item-header">
                <span class="role">${hl(it.name, keywords)}</span>
                <span class="date">${it.date}</span>
              </div>
              <div class="company">${hl(it.issuer, keywords)}</div>
              ${it.url ? `<a href="${it.url}" style="font-size: 8pt; color: ${COLORS.textSecondary}; text-decoration: none;" target="_blank">View Certificate</a>` : ""}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}

      ${customSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as CustomItem;
            return `
              <div style="margin-bottom: 8pt;">
                <div style="font-weight: bold; font-size: 10pt;">${hl(it.title, keywords)}</div>
                <div style="font-size: 9pt; margin-top: 2pt; line-height: 1.4;">${hl(it.content, keywords)}</div>
              </div>
            `;
          })
          .join("")}
      `,
        )
        .join("")}
    </body>
    </html>
  `;
}

function generateTechModernHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
  keywords: string[] = [],
): string {
  const { personal, sections } = content;
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("tech-modern", sizePreset);

  const styles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontConfig.web};
      font-size: ${sizes.body}pt;
      color: ${COLORS.text};
      background: #fff;
      line-height: ${sizes.lineHeight};
    }
    .header {
      margin-bottom: 12pt;
      padding-bottom: 10pt;
      border-bottom: 1.5pt solid ${COLORS.accent};
    }
    .name {
      font-size: ${sizes.name}pt;
      font-weight: bold;
      color: ${COLORS.text};
      margin-bottom: 8pt;
    }
    .title {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.accent};
      margin-bottom: 6pt;
    }
    .contact-text {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textSecondary};
      margin-bottom: 2pt;
    }
    .links-row {
      display: flex;
      flex-wrap: wrap;
      margin-top: 4pt;
    }
    .contact-item {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textSecondary};
    }
    .link {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.accent};
      text-decoration: none;
    }
    .link-separator {
      font-size: ${sizes.contact}pt;
      color: ${COLORS.textSecondary};
      margin: 0 5pt;
    }
    .container {
      display: flex;
    }
    .sidebar {
      width: 32%;
      padding-top: 8pt;
      padding-right: 10pt;
      border-right: 0.5pt solid ${COLORS.borderLight};
    }
    .main {
      width: 68%;
      padding-top: 8pt;
      padding-left: 12pt;
    }
    .sidebar-section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${COLORS.accent};
      margin-bottom: 6pt;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
    }
    .skill-category {
      font-size: ${sizes.small}pt;
      font-weight: bold;
      margin-top: 6pt;
      margin-bottom: 3pt;
      color: ${COLORS.text};
    }
    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 3pt;
      margin-bottom: 6pt;
    }
    .skill-tag {
      font-size: ${sizes.small - 1}pt;
      background: #eff6ff;
      color: ${COLORS.accent};
      padding: 2pt 5pt;
    }
    .cert-item {
      margin-bottom: 6pt;
    }
    .cert-name {
      font-size: ${sizes.small}pt;
      font-weight: bold;
    }
    .cert-issuer {
      font-size: ${sizes.small - 1}pt;
      color: ${COLORS.textSecondary};
    }
    .main-section-title {
      font-size: ${sizes.sectionTitle}pt;
      font-weight: bold;
      color: ${COLORS.accent};
      margin-top: 10pt;
      margin-bottom: 6pt;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
    }
    .item {
      margin-bottom: 10pt;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .role {
      font-weight: bold;
      font-size: ${sizes.body}pt;
    }
    .date {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textSecondary};
    }
    .company {
      font-size: ${sizes.small}pt;
      color: ${COLORS.textTertiary};
      margin-bottom: 3pt;
    }
    ul {
      list-style: none;
      padding-left: 10pt;
      margin: 2pt 0;
    }
    li {
      font-size: ${sizes.bullet}pt;
      margin-bottom: 1pt;
      position: relative;
    }
    li::before {
      content: "•";
      position: absolute;
      left: -8pt;
      color: ${COLORS.accent};
    }
    .project-card {
      background: #f8fafc;
      padding: 8pt;
      margin-bottom: 8pt;
      border-left: 2pt solid ${COLORS.accent};
    }
    .project-name {
      font-weight: bold;
      font-size: ${sizes.body}pt;
      margin-bottom: 2pt;
    }
    .project-tech {
      display: flex;
      flex-wrap: wrap;
      gap: 4pt;
      margin-top: 3pt;
    }
    .project-tech-tag {
      font-size: ${sizes.small - 1}pt;
      color: ${COLORS.accent};
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4; margin: ${PAGE.paddingTop}mm; }
    }
  `;

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const certSections = sections.filter(
    (s) => s.visible && s.type === "certifications",
  );
  const mainSections = sections.filter(
    (s) => s.visible && s.type !== "skills" && s.type !== "certifications",
  );

  const sidebarHTML = `
    <div class="sidebar">
      ${sidebarSections
        .map(
          (section) => `
        <div class="sidebar-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as SkillsItem;
            return `
            <div class="skill-category">${hl(it.category, keywords)}</div>
            <div class="skill-tags">
              ${it.skills.map((skill) => `<span class="skill-tag">${hl(skill, keywords)}</span>`).join("")}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}
      
      ${certSections
        .map(
          (section) => `
        <div class="sidebar-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            const it = item as CertificationsItem;
            return `
            <div class="cert-item">
              <div class="cert-name">${hl(it.name, keywords)}</div>
              <div class="cert-issuer">${hl(it.issuer, keywords)} • ${it.date}</div>
              ${it.url ? `<a href="${it.url}" style="font-size: 7pt; color: ${COLORS.accent}; text-decoration: none;" target="_blank">View Certificate</a>` : ""}
            </div>
          `;
          })
          .join("")}
      `,
        )
        .join("")}
    </div>
  `;

  const mainHTML = `
    <div class="main">
      ${
        personal.summary
          ? `
        <div class="main-section-title">Summary</div>
        <div style="font-size: 10pt; margin-bottom: 10pt; line-height: 1.4;">${hl(personal.summary, keywords)}</div>
      `
          : ""
      }
      
      ${mainSections
        .map(
          (section) => `
        <div class="main-section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            if (item.type === "experience") {
              const it = item as ExperienceItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.role, keywords)}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${hl(it.company, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}</div>
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "education") {
              const it = item as EducationItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${hl(it.degree, keywords)}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${hl(it.institution, keywords)}${it.location ? `, ${hl(it.location, keywords)}` : ""}${it.gpa ? ` • GPA: ${it.gpa}` : ""}</div>
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li style="font-size: 9pt;">${hl(b, keywords)}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "projects") {
              const it = item as ProjectsItem;
              return `
              <div class="project-card">
                <div class="item-header">
                  <span class="project-name">${hl(it.name, keywords)}</span>
                  ${it.url ? `<a href="${it.url}" style="font-size: 8pt; color: ${COLORS.accent};" target="_blank">View</a>` : ""}
                </div>
                ${it.description ? `<div style="font-size: 9pt; margin-bottom: 2pt;">${hl(it.description, keywords)}</div>` : ""}
                ${
                  it.techStack?.length
                    ? `
                  <div class="project-tech">
                    ${it.techStack.map((tech, i) => `<span class="project-tech-tag">${hl(tech, keywords)}${i < it.techStack.length - 1 ? " •" : ""}</span>`).join("")}
                  </div>
                `
                    : ""
                }
                ${
                  it.bullets?.length
                    ? `
                  <div style="margin-top: 4pt;">
                    ${it.bullets
                      .map(
                        (b) => `
                      <div style="display: flex; font-size: 9pt; margin-bottom: 1pt; padding-left: 10pt; position: relative;">
                        <span style="position: absolute; left: 0; color: ${COLORS.accent};">•</span>
                        ${hl(b, keywords)}
                      </div>
                    `,
                      )
                      .join("")}
                  </div>
                `
                    : ""
                }
              </div>
            `;
            }
            if (item.type === "custom") {
              const it = item as CustomItem;
              return `
              <div style="margin-bottom: 6pt;">
                <div style="font-weight: bold; font-size: 10pt;">${hl(it.title, keywords)}</div>
                <div style="font-size: 9pt; margin-top: 2pt;">${hl(it.content, keywords)}</div>
              </div>
            `;
            }
            return "";
          })
          .join("")}
      `,
        )
        .join("")}
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body style="padding: ${mmToPt(PAGE.paddingTop)}pt ${mmToPt(PAGE.paddingRight)}pt ${mmToPt(PAGE.paddingBottom)}pt ${mmToPt(PAGE.paddingLeft)}pt;">
      <div class="header">
        <div class="name">${personal.name || "Your Name"}</div>
        <div class="contact-text">
          ${[personal.email, personal.phone, personal.location]
            .filter(Boolean)
            .join(" \u00b7 ")}
        </div>
        ${
          personal.links.length > 0
            ? `
        <div class="links-row">
          ${personal.links.map((link, i) => `<a href="${link.url}" class="link" target="_blank">${link.label}</a>${i < personal.links.length - 1 ? '<span class="link-separator">\u2022</span>' : ""}`).join("")}
        </div>
        `
            : ""
        }
      </div>
      <div class="container">
        ${sidebarHTML}
        ${mainHTML}
      </div>
    </body>
    </html>
  `;
}

export function generateResumeHTML(
  content: ResumeContent,
  templateId: string,
  highlightOptions?: HighlightOptions,
): string {
  const font = content.style?.font || DEFAULT_STYLE.font;
  const sizePreset = content.style?.sizePreset || DEFAULT_STYLE.sizePreset;
  const keywords =
    highlightOptions?.showHighlights &&
    highlightOptions.highlightKeywords.length > 0
      ? highlightOptions.highlightKeywords
      : [];

  switch (templateId as TemplateId) {
    case "modern-two-col":
      return generateModernTwoColHTML(content, font, sizePreset, keywords);
    case "compact-pro":
      return generateCompactProHTML(content, font, sizePreset, keywords);
    case "creative-portfolio":
      return generateCreativePortfolioHTML(content, font, sizePreset, keywords);
    case "executive-minimal":
      return generateExecutiveMinimalHTML(content, font, sizePreset, keywords);
    case "tech-modern":
      return generateTechModernHTML(content, font, sizePreset, keywords);
    case "ats-single":
    default:
      return generateATSSingleHTML(content, font, sizePreset, keywords);
  }
}

export {
  generateATSSingleHTML,
  generateModernTwoColHTML,
  generateCompactProHTML,
  generateCreativePortfolioHTML,
  generateExecutiveMinimalHTML,
  generateTechModernHTML,
};
