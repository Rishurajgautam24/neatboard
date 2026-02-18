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

const templateRegistry: Record<string, React.FC<{ content: ResumeContent }>> = {
  "ats-single": ATSSingleTemplate,
  "modern-two-col": ModernTwoColTemplate,
  "compact-pro": CompactProTemplate,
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
): string {
  if (item.type === "experience") {
    const it = item as ExperienceItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${it.role}</span>
          <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
        </div>
        <div class="company">${it.company}${it.location ? `, ${it.location}` : ""}</div>
        ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  }
  if (item.type === "education") {
    const it = item as EducationItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${it.degree}</span>
          <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
        </div>
        <div class="company">${it.institution}${it.location ? `, ${it.location}` : ""}${it.gpa ? ` • GPA: ${it.gpa}` : ""}</div>
        ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  }
  if (item.type === "skills") {
    const it = item as SkillsItem;
    return `<div class="skills-row"><span class="skills-category">${it.category}: </span>${it.skills.join(", ")}</div>`;
  }
  if (item.type === "projects") {
    const it = item as ProjectsItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${it.name}</span>
          ${it.url ? `<a href="${it.url}" class="link">View Project</a>` : ""}
        </div>
        ${it.description ? `<div class="description">${it.description}</div>` : ""}
        ${it.techStack?.length ? `<div class="tech">Tech: ${it.techStack.join(", ")}</div>` : ""}
        ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  }
  if (item.type === "certifications") {
    const it = item as CertificationsItem;
    return `
      <div class="item">
        <div class="item-header">
          <span class="role">${it.name}</span>
          <span class="date">${it.date}</span>
        </div>
        <div class="company">${it.issuer}</div>
        ${it.url ? `<a href="${it.url}" class="link">View Certificate</a>` : ""}
      </div>
    `;
  }
  if (item.type === "custom") {
    const it = item as CustomItem;
    return `
      <div class="item">
        <span class="role">${it.title}</span>
        <div class="content">${it.content}</div>
      </div>
    `;
  }
  return "";
}

function generateATSSingleHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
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
      const itemsHTML = section.items.map(renderItemHTML).join("");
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
              ${personal.links.map((link, i) => `<a href="${link.url}" class="link">${link.label}</a>${i < personal.links.length - 1 ? " <span>•</span> " : ""}`).join("")}
            </div>
          `
              : ""
          }
          ${personal.summary ? `<div class="summary">${personal.summary}</div>` : ""}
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
    .container {
      display: flex;
      min-height: 100%;
    }
    .sidebar {
      width: 33%;
      background: ${COLORS.sidebarBg};
      padding: ${mmToPt(spacing.sidebarPadding)}pt 10pt;
    }
    .main {
      width: 67%;
      padding: ${mmToPt(spacing.mainPadding)}pt 15pt;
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
        ${personal.links.map((link) => `<a href="${link.url}" class="link">${link.label}</a>`).join("")}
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
            return `<div class="skills-category">${it.category}</div><div class="skills-list">${it.skills.join(", ")}</div>`;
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
          <div class="section-title">About</div>
          <div class="about-text">${personal.summary}</div>
        </div>
      `
          : ""
      }
      ${mainSections
        .map(
          (section) => `
        <div class="section-title">${section.title}</div>
        ${section.items
          .map((item) => {
            if (item.type === "experience") {
              const it = item as ExperienceItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${it.role}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${it.company}</div>
                ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
              </div>
            `;
            }
            if (item.type === "education") {
              const it = item as EducationItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${it.degree}</span>
                  <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                </div>
                <div class="company">${it.institution}${it.gpa ? ` • GPA: ${it.gpa}` : ""}</div>
              </div>
            `;
            }
            if (item.type === "projects") {
              const it = item as ProjectsItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${it.name}</span>
                  ${it.url ? `<a href="${it.url}" class="link">View</a>` : ""}
                </div>
                ${it.description ? `<div style="font-size: ${sizes.small}pt; color: ${COLORS.textSecondary}; margin-bottom: 2pt;">${it.description}</div>` : ""}
                ${it.techStack?.length ? `<div style="font-size: ${sizes.small - 1}pt; color: ${COLORS.textSecondary};">Tech: ${it.techStack.join(", ")}</div>` : ""}
              </div>
            `;
            }
            if (item.type === "certifications") {
              const it = item as CertificationsItem;
              return `
              <div class="item">
                <div class="item-header">
                  <span class="role">${it.name}</span>
                  <span class="date">${it.date}</span>
                </div>
                <div class="company">${it.issuer}</div>
                ${it.url ? `<a href="${it.url}" class="link">View Certificate</a>` : ""}
              </div>
            `;
            }
            if (item.type === "custom") {
              const it = item as CustomItem;
              return `
              <div class="item">
                <span class="role">${it.title}</span>
                <div style="font-size: ${sizes.small}pt; color: ${COLORS.textSecondary}; margin-top: 2pt;">${it.content}</div>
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
      <div class="container">
        ${sidebarHTML}
        ${mainHTML}
      </div>
    </body>
    </html>
  `;
}

function generateCompactProHTML(
  content: ResumeContent,
  font: FontOption,
  sizePreset: SizePreset,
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
      flex-shrink: 0;
    }
    .skills-list {
      flex: 1;
      font-size: ${sizes.small}pt;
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
                    <div class="role">${it.role}</div>
                    <div class="company">${it.company}${it.location ? `, ${it.location}` : ""}</div>
                    ${it.bullets?.length ? `<ul>${it.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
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
                    <div class="role">${it.degree}</div>
                    <div class="company">${it.institution}${it.location ? `, ${it.location}` : ""}</div>
                    ${it.gpa ? `<div style="font-size: ${sizes.small}pt; color: ${COLORS.textSecondary};">GPA: ${it.gpa}</div>` : ""}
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
                  <div class="skills-category">${it.category}</div>
                  <div class="skills-list">${it.skills.join(", ")}</div>
                </div>
              </div>
            `;
          }
          if (item.type === "projects") {
            const it = item as ProjectsItem;
            return `
              <div class="item">
                <div class="item-grid">
                  <div class="date-col">${it.name}</div>
                  <div class="content-col">
                    <div style="font-size: ${sizes.small}pt;">${it.description || ""}</div>
                    ${it.techStack?.length ? `<div style="font-size: ${sizes.small}pt; color: ${COLORS.textSecondary}; margin-top: 2pt;">| ${it.techStack.join(", ")}</div>` : ""}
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
                    <div class="role">${it.name} - ${it.issuer}</div>
                    ${it.url ? `<a href="${it.url}" class="link" style="margin-top: 2pt;">View Certificate</a>` : ""}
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
                  <div class="skills-category">${it.title}</div>
                  <div class="skills-list">${it.content}</div>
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
            ${personal.summary ? `<div class="summary">${personal.summary}</div>` : ""}
          </div>
          <div class="header-right">
            ${personal.email ? `<div class="contact-info">${personal.email}</div>` : ""}
            ${personal.phone ? `<div class="contact-info">${personal.phone}</div>` : ""}
            ${personal.location ? `<div class="contact-info">${personal.location}</div>` : ""}
            ${personal.links.map((link) => `<a href="${link.url}" class="link">${link.label}</a>`).join("")}
          </div>
        </div>
        ${sectionsHTML}
      </div>
    </body>
    </html>
  `;
}

export function generateResumeHTML(
  content: ResumeContent,
  templateId: string,
): string {
  const font = content.style?.font || DEFAULT_STYLE.font;
  const sizePreset = content.style?.sizePreset || DEFAULT_STYLE.sizePreset;

  switch (templateId as TemplateId) {
    case "modern-two-col":
      return generateModernTwoColHTML(content, font, sizePreset);
    case "compact-pro":
      return generateCompactProHTML(content, font, sizePreset);
    case "ats-single":
    default:
      return generateATSSingleHTML(content, font, sizePreset);
  }
}

export {
  generateATSSingleHTML,
  generateModernTwoColHTML,
  generateCompactProHTML,
};
