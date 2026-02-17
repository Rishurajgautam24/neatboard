import React from "react";
import { pdf } from "@react-pdf/renderer";
import { prisma } from "@/lib/db";
import type { ResumeContent } from "@/types/resume";
import { ATSSingleTemplate } from "./templates/ats-single";
import { ModernTwoColTemplate } from "./templates/modern-two-col";
import { CompactProTemplate } from "./templates/compact-pro";

const templateRegistry: Record<string, React.FC<{ content: ResumeContent }>> = {
  "ats-single": ATSSingleTemplate,
  "modern-two-col": ModernTwoColTemplate,
  "compact-pro": CompactProTemplate,
};

export async function exportToPDF(
  versionId: string,
  userId: string,
): Promise<ArrayBuffer> {
  // Fetch version with authorization check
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

  // Get the template component
  const TemplateComponent =
    templateRegistry[version.templateId] || templateRegistry["ats-single"];

  // Generate PDF using react-pdf
  const pdfBlob = await pdf(
    React.createElement(TemplateComponent, { content }) as any,
  ).toBlob();

  // Convert Blob to ArrayBuffer
  return await pdfBlob.arrayBuffer();
}

// Keep generateResumeHTML for the preview API (it doesn't use Playwright)
export function generateResumeHTML(
  content: ResumeContent,
  templateId: string,
): string {
  const { personal, sections } = content;

  // Generate CSS based on template
  let templateStyles = "";
  switch (templateId) {
    case "ats-single":
      templateStyles = `
        body { font-family: 'Georgia', serif; }
        .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
        h1 { font-size: 24px; font-weight: bold; margin-bottom: 8px; }
        .contact { font-size: 11px; }
        .section-title { font-size: 14px; font-weight: bold; border-bottom: 1px solid #666; padding-bottom: 3px; margin-bottom: 10px; }
        .item { margin-bottom: 12px; }
        .item-header { display: flex; justify-content: space-between; }
        .role { font-weight: bold; }
        .date { font-size: 10px; color: #666; }
        .company { font-size: 11px; }
        ul { margin: 5px 0; padding-left: 20px; }
        li { font-size: 10px; margin-bottom: 2px; }
      `;
      break;
    case "modern-two-col":
      templateStyles = `
        body { font-family: 'Arial', sans-serif; }
        .container { display: grid; grid-template-columns: 1fr 2fr; gap: 30px; }
        .sidebar { background: #f5f5f5; padding: 15px; }
        .main { padding: 15px; }
        .header { text-align: center; margin-bottom: 20px; }
        h1 { font-size: 22px; color: #2563eb; margin-bottom: 5px; }
        .section-title { font-size: 13px; color: #2563eb; font-weight: bold; margin-bottom: 10px; }
        .item { margin-bottom: 10px; }
        .item-header { display: flex; justify-content: space-between; font-size: 11px; }
        .role { font-weight: bold; }
        ul { margin: 5px 0; padding-left: 15px; }
        li { font-size: 9px; margin-bottom: 2px; }
      `;
      break;
    case "compact-pro":
      templateStyles = `
        body { font-family: 'Helvetica', sans-serif; font-size: 10px; line-height: 1.3; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
        .header-left h1 { font-size: 20px; font-weight: bold; margin: 0; }
        .header-right { text-align: right; font-size: 9px; }
        .section-title { font-size: 11px; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #ccc; padding-bottom: 2px; margin-bottom: 8px; }
        .item { margin-bottom: 8px; }
        .item-grid { display: grid; grid-template-columns: 80px 1fr; gap: 10px; }
        .date { text-align: right; font-size: 9px; color: #666; }
        .role { font-weight: bold; font-size: 10px; }
        .company { font-size: 9px; }
        ul { margin: 3px 0; padding-left: 15px; }
        li { font-size: 9px; margin-bottom: 1px; }
      `;
      break;
    default:
      templateStyles = `
        body { font-family: 'Georgia', serif; }
        .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
      `;
  }

  // Generate HTML content (simplified for preview)
  let htmlContent = "";

  if (templateId === "modern-two-col") {
    htmlContent = `
      <div class="container">
        <div class="sidebar">
          <div class="header">
            <h1>${personal.name || "Your Name"}</h1>
            ${personal.email ? `<div>${personal.email}</div>` : ""}
            ${personal.phone ? `<div>${personal.phone}</div>` : ""}
            ${personal.location ? `<div>${personal.location}</div>` : ""}
          </div>
          ${
            personal.links.length > 0
              ? `
            <div style="margin-top: 15px;">
              <div class="section-title">Links</div>
              ${personal.links.map((link) => `<div><a href="${link.url}">${link.label}</a></div>`).join("")}
            </div>
          `
              : ""
          }
          ${sections
            .filter((s) => s.visible && s.type === "skills")
            .map(
              (section) => `
            <div style="margin-top: 15px;">
              <div class="section-title">${section.title}</div>
              ${section.items
                .map((item) =>
                  item.type === "skills"
                    ? `
                <div style="margin-bottom: 8px;">
                  <div style="font-weight: bold; font-size: 10px;">${(item as any).category}</div>
                  <div style="font-size: 9px;">${(item as any).skills.join(", ")}</div>
                </div>
              `
                    : "",
                )
                .join("")}
            </div>
          `,
            )
            .join("")}
        </div>
        <div class="main">
          ${
            personal.summary
              ? `
            <div style="margin-bottom: 20px;">
              <div class="section-title">About</div>
              <div style="font-size: 10px;">${personal.summary}</div>
            </div>
          `
              : ""
          }
          ${sections
            .filter((s) => s.visible && s.type !== "skills")
            .map(
              (section) => `
            <div style="margin-bottom: 20px;">
              <div class="section-title">${section.title}</div>
              ${section.items
                .map((item) => {
                  if (item.type === "experience") {
                    return `
                    <div class="item">
                      <div class="item-header">
                        <span class="role">${(item as any).role}</span>
                        <span>${(item as any).startDate} – ${(item as any).endDate || "Present"}</span>
                      </div>
                      <div class="company">${(item as any).company}</div>
                      ${
                        (item as any).bullets.length > 0
                          ? `
                        <ul>
                          ${(item as any).bullets.map((b: string) => `<li>${b}</li>`).join("")}
                        </ul>
                      `
                          : ""
                      }
                    </div>
                  `;
                  } else if (item.type === "education") {
                    return `
                    <div class="item">
                      <div class="item-header">
                        <span class="role">${(item as any).degree}</span>
                        <span>${(item as any).startDate} – ${(item as any).endDate || "Present"}</span>
                      </div>
                      <div class="company">${(item as any).institution}${(item as any).gpa ? ` • GPA: ${(item as any).gpa}` : ""}</div>
                    </div>
                  `;
                  }
                  return "";
                })
                .join("")}
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
  } else if (templateId === "compact-pro") {
    htmlContent = `
      <div class="header">
        <div class="header-left">
          <h1>${personal.name || "Your Name"}</h1>
          ${personal.summary ? `<div style="font-size: 9px; color: #666; margin-top: 3px;">${personal.summary}</div>` : ""}
        </div>
        <div class="header-right">
          ${personal.email ? `<div>${personal.email}</div>` : ""}
          ${personal.phone ? `<div>${personal.phone}</div>` : ""}
          ${personal.location ? `<div>${personal.location}</div>` : ""}
          ${personal.links.map((link) => `<div><a href="${link.url}">${link.label}</a></div>`).join("")}
        </div>
      </div>
      ${sections
        .filter((s) => s.visible)
        .map(
          (section) => `
        <div style="margin-bottom: 12px;">
          <div class="section-title">${section.title}</div>
          ${section.items
            .map((item) => {
              if (item.type === "experience" || item.type === "education") {
                const isExperience = item.type === "experience";
                const title = isExperience
                  ? (item as any).role
                  : (item as any).degree;
                const subtitle = isExperience
                  ? (item as any).company
                  : (item as any).institution;
                const gpa =
                  !isExperience && (item as any).gpa
                    ? ` • GPA: ${(item as any).gpa}`
                    : "";
                return `
                <div class="item">
                  <div class="item-grid">
                    <div class="date">${(item as any).startDate} – ${(item as any).endDate || "Present"}</div>
                    <div>
                      <div class="role">${title}</div>
                      <div class="company">${subtitle}${(item as any).location ? `, ${(item as any).location}` : ""}${gpa}</div>
                      ${
                        (item as any).bullets &&
                        (item as any).bullets.length > 0
                          ? `
                        <ul>
                          ${(item as any).bullets.map((b: string) => `<li>${b}</li>`).join("")}
                        </ul>
                      `
                          : ""
                      }
                    </div>
                  </div>
                </div>
              `;
              } else if (item.type === "skills") {
                return `
                <div class="item">
                  <div class="item-grid">
                    <div style="font-weight: bold; text-align: right;">${(item as any).category}</div>
                    <div>${(item as any).skills.join(", ")}</div>
                  </div>
                </div>
              `;
              }
              return "";
            })
            .join("")}
        </div>
      `,
        )
        .join("")}
    `;
  } else {
    // Default ATS Single Column
    htmlContent = `
      <div class="header">
        <h1>${personal.name || "Your Name"}</h1>
        <div class="contact">
          ${[personal.email, personal.phone, personal.location].filter(Boolean).join(" • ")}
        </div>
        ${
          personal.links.length > 0
            ? `
          <div class="contact" style="margin-top: 3px;">
            ${personal.links.map((link) => `<a href="${link.url}">${link.label}</a>`).join(" • ")}
          </div>
        `
            : ""
        }
        ${personal.summary ? `<div style="margin-top: 10px; font-size: 10px; text-align: left;">${personal.summary}</div>` : ""}
      </div>
      ${sections
        .filter((s) => s.visible)
        .map(
          (section) => `
        <div style="margin-bottom: 15px;">
          <div class="section-title">${section.title}</div>
          ${section.items
            .map((item) => {
              if (item.type === "experience" || item.type === "education") {
                const isExp = item.type === "experience";
                const it = item as any;
                const title = isExp ? it.role : it.degree;
                const subtitle = isExp ? it.company : it.institution;
                const gpa = !isExp && it.gpa ? ` • GPA: ${it.gpa}` : "";
                return `
                <div class="item">
                  <div class="item-header">
                    <span class="role">${title}</span>
                    <span class="date">${it.startDate} – ${it.endDate || "Present"}</span>
                  </div>
                  <div class="company">${subtitle}${it.location ? `, ${it.location}` : ""}${gpa}</div>
                  ${
                    it.bullets && it.bullets.length > 0
                      ? `
                    <ul>
                      ${it.bullets.map((b: string) => `<li>${b}</li>`).join("")}
                    </ul>
                  `
                      : ""
                  }
                </div>
              `;
              } else if (item.type === "skills") {
                return `
                <div style="font-size: 10px; margin-bottom: 5px;">
                  <span style="font-weight: bold;">${(item as any).category}: </span>
                  <span>${(item as any).skills.join(", ")}</span>
                </div>
              `;
              }
              return "";
            })
            .join("")}
        </div>
      `,
        )
        .join("")}
    `;
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          padding: 20px;
          color: #000;
          background: #fff;
        }
        ${templateStyles}
        a { color: #2563eb; text-decoration: none; }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      ${htmlContent}
    </body>
    </html>
  `;
}
