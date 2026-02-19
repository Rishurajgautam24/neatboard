import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import type {
  ResumeContent,
  SectionItem,
  ExperienceItem,
  EducationItem,
  SkillsItem,
  ProjectsItem,
  CertificationsItem,
  CustomItem,
} from "@/types/resume";
import {
  PAGE,
  FONTS,
  COLORS,
  getEffectiveSizes,
  type FontOption,
  type SizePreset,
  DEFAULT_STYLE,
} from "@/lib/template-styles";
import { MarkdownText } from "@/components/pdf/renderer/markdown-text";

interface TemplateProps {
  content: ResumeContent;
}

function createStyles(font: FontOption, sizePreset: SizePreset) {
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("executive-minimal", sizePreset);

  return StyleSheet.create({
    page: {
      fontFamily: fontConfig.pdf,
      fontSize: sizes.body,
      lineHeight: sizes.lineHeight,
      paddingTop: `${PAGE.paddingTop}mm`,
      paddingBottom: `${PAGE.paddingBottom}mm`,
      paddingLeft: `${PAGE.paddingLeft}mm`,
      paddingRight: `${PAGE.paddingRight}mm`,
    },
    header: {
      textAlign: "center",
      paddingBottom: 20,
      marginBottom: 16,
      borderBottom: `1pt solid ${COLORS.borderLight}`,
    },
    name: {
      fontSize: sizes.name,
      fontWeight: "bold",
      color: COLORS.text,
      marginBottom: 10,
      letterSpacing: 1,
    },
    contactText: {
      fontSize: sizes.contact,
      color: COLORS.textTertiary,
      marginBottom: 4,
      textAlign: "center" as const,
    },
    linksText: {
      fontSize: sizes.contact,
      color: COLORS.textTertiary,
      textAlign: "center" as const,
      marginTop: 2,
    },
    contactItem: {
      fontSize: sizes.contact,
      color: COLORS.textTertiary,
    },
    link: {
      fontSize: sizes.contact,
      color: COLORS.textTertiary,
      textDecoration: "none",
    },
    sectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: COLORS.text,
      marginTop: 16,
      marginBottom: 10,
      textTransform: "uppercase",
      letterSpacing: 1.5,
    },
    summary: {
      fontSize: sizes.body,
      lineHeight: sizes.lineHeight,
      color: COLORS.textTertiary,
      marginBottom: 12,
      textAlign: "justify",
    },
    competenciesContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 12,
    },
    competency: {
      fontSize: sizes.small,
      backgroundColor: "#f5f5f5",
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    item: {
      marginBottom: 14,
    },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 2,
    },
    role: {
      fontWeight: "bold",
      fontSize: sizes.body,
      flex: 1,
    },
    date: {
      fontSize: sizes.small,
      color: COLORS.textSecondary,
    },
    company: {
      fontSize: sizes.small,
      color: COLORS.textTertiary,
      marginBottom: 4,
    },
    bullet: {
      flexDirection: "row",
      fontSize: sizes.bullet,
      marginBottom: 2,
      paddingLeft: 15,
    },
    bulletDot: {
      width: 10,
      fontSize: sizes.bullet,
      color: COLORS.textSecondary,
    },
    educationItem: {
      marginBottom: 8,
    },
    projectItem: {
      marginBottom: 10,
      paddingLeft: 8,
      borderLeft: `1pt solid ${COLORS.borderLight}`,
    },
    projectName: {
      fontWeight: "bold",
      fontSize: sizes.body,
    },
    projectTech: {
      fontSize: sizes.small - 1,
      color: COLORS.textSecondary,
      marginTop: 2,
      marginBottom: 2,
    },
  });
}

function ExperienceItemComponent({
  item,
  styles,
}: {
  item: ExperienceItem;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.role}</Text>
        <Text style={styles.date}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
      </View>
      <Text style={styles.company}>
        {item.company}
        {item.location ? `, ${item.location}` : ""}
      </Text>
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <MarkdownText style={{ flex: 1 }}>{bullet}</MarkdownText>
        </View>
      ))}
    </View>
  );
}

function EducationItemComponent({
  item,
  styles,
}: {
  item: EducationItem;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.educationItem}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.degree}</Text>
        <Text style={styles.date}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
      </View>
      <Text style={styles.company}>
        {item.institution}
        {item.location ? `, ${item.location}` : ""}
        {item.gpa ? ` • GPA: ${item.gpa}` : ""}
      </Text>
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <MarkdownText style={{ flex: 1, fontSize: 9 }}>{bullet}</MarkdownText>
        </View>
      ))}
    </View>
  );
}

function ProjectsItemComponent({
  item,
  styles,
}: {
  item: ProjectsItem;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.projectItem}>
      <View style={styles.itemHeader}>
        <Text style={styles.projectName}>{item.name}</Text>
        {item.url && (
          <Link
            src={item.url}
            style={{ fontSize: 8, color: COLORS.textSecondary }}
          >
            View
          </Link>
        )}
      </View>
      {item.techStack.length > 0 && (
        <Text style={styles.projectTech}>{item.techStack.join(" • ")}</Text>
      )}
      {item.description && (
        <MarkdownText style={{ fontSize: 9, marginBottom: 2 }}>
          {item.description}
        </MarkdownText>
      )}
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <MarkdownText style={{ flex: 1, fontSize: 9 }}>{bullet}</MarkdownText>
        </View>
      ))}
    </View>
  );
}

function CertificationsItemComponent({
  item,
  styles,
}: {
  item: CertificationsItem;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.educationItem}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.name}</Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>
      <Text style={styles.company}>{item.issuer}</Text>
      {item.url && (
        <Link
          src={item.url}
          style={{ fontSize: 8, color: COLORS.textSecondary, marginTop: 2 }}
        >
          View Certificate
        </Link>
      )}
    </View>
  );
}

function SectionItemComponent({
  item,
  styles,
}: {
  item: SectionItem;
  styles: ReturnType<typeof createStyles>;
}) {
  switch (item.type) {
    case "experience":
      return (
        <ExperienceItemComponent
          item={item as ExperienceItem}
          styles={styles}
        />
      );
    case "education":
      return (
        <EducationItemComponent item={item as EducationItem} styles={styles} />
      );
    case "projects":
      return (
        <ProjectsItemComponent item={item as ProjectsItem} styles={styles} />
      );
    case "certifications":
      return (
        <CertificationsItemComponent
          item={item as CertificationsItem}
          styles={styles}
        />
      );
    case "custom":
      const customItem = item as CustomItem;
      return (
        <View style={{ marginBottom: 8 }}>
          <Text style={{ fontWeight: "bold", fontSize: 10 }}>
            {customItem.title}
          </Text>
          <MarkdownText style={{ fontSize: 9, marginTop: 2, lineHeight: 1.4 }}>
            {customItem.content}
          </MarkdownText>
        </View>
      );
    default:
      return null;
  }
}

export function ExecutiveMinimalTemplate({ content }: TemplateProps) {
  const { personal, sections, style } = content;
  const font = style?.font || DEFAULT_STYLE.font;
  const sizePreset = style?.sizePreset || DEFAULT_STYLE.sizePreset;
  const styles = createStyles(font, sizePreset);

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

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{personal.name || "Your Name"}</Text>
          <Text style={styles.contactText}>
            {[personal.email, personal.phone, personal.location]
              .filter(Boolean)
              .join(" \u00b7 ")}
          </Text>
          {personal.links.length > 0 && (
            <Text style={styles.linksText}>
              {personal.links.map((link, index) => (
                <React.Fragment key={link.id}>
                  <Link src={link.url} style={styles.link}>
                    {link.label}
                  </Link>
                  {index < personal.links.length - 1 && (
                    <Text style={styles.contactItem}>{" \u2022 "}</Text>
                  )}
                </React.Fragment>
              ))}
            </Text>
          )}
        </View>

        {/* Executive Summary */}
        {personal.summary && (
          <>
            <Text style={styles.sectionTitle}>Executive Summary</Text>
            <MarkdownText style={styles.summary}>
              {personal.summary}
            </MarkdownText>
          </>
        )}

        {/* Core Competencies */}
        {allSkills.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Core Competencies</Text>
            <View style={styles.competenciesContainer}>
              {allSkills.slice(0, 12).map((skill, i) => (
                <Text key={i} style={styles.competency}>
                  {skill}
                </Text>
              ))}
            </View>
          </>
        )}

        {/* Professional Experience */}
        {experienceSections.map((section) => (
          <View key={section.id}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <ExperienceItemComponent
                key={item.id}
                item={item as ExperienceItem}
                styles={styles}
              />
            ))}
          </View>
        ))}

        {/* Projects */}
        {projectSections.map((section) => (
          <View key={section.id}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <ProjectsItemComponent
                key={item.id}
                item={item as ProjectsItem}
                styles={styles}
              />
            ))}
          </View>
        ))}

        {/* Education */}
        {educationSections.map((section) => (
          <View key={section.id}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <EducationItemComponent
                key={item.id}
                item={item as EducationItem}
                styles={styles}
              />
            ))}
          </View>
        ))}

        {/* Certifications */}
        {certSections.map((section) => (
          <View key={section.id}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <CertificationsItemComponent
                key={item.id}
                item={item as CertificationsItem}
                styles={styles}
              />
            ))}
          </View>
        ))}

        {/* Custom Sections */}
        {customSections.map((section) => (
          <View key={section.id}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <SectionItemComponent key={item.id} item={item} styles={styles} />
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
