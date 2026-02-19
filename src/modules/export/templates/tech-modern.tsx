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
  const sizes = getEffectiveSizes("tech-modern", sizePreset);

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
      marginBottom: 12,
      paddingBottom: 10,
      borderBottom: `1.5pt solid ${COLORS.accent}`,
    },
    name: {
      fontSize: sizes.name,
      fontWeight: "bold",
      color: COLORS.text,
      marginBottom: 8,
    },
    title: {
      fontSize: sizes.contact,
      color: COLORS.accent,
      marginBottom: 6,
    },
    contactText: {
      fontSize: sizes.contact,
      color: COLORS.textSecondary,
      marginBottom: 4,
    },
    linksText: {
      fontSize: sizes.contact,
      color: COLORS.accent,
      marginTop: 2,
    },
    contactItem: {
      fontSize: sizes.contact,
      color: COLORS.textSecondary,
    },
    link: {
      fontSize: sizes.contact,
      color: COLORS.accent,
      textDecoration: "none",
    },
    linkSeparator: {
      fontSize: sizes.contact,
      color: COLORS.textSecondary,
    },
    container: {
      flexDirection: "row" as const,
      flex: 1,
    },
    sidebar: {
      width: "32%",
      paddingTop: 8,
      paddingRight: 10,
      borderRight: `0.5pt solid ${COLORS.borderLight}`,
    },
    main: {
      width: "68%",
      paddingTop: 8,
      paddingLeft: 12,
    },
    sidebarSectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: COLORS.accent,
      marginBottom: 6,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    skillCategory: {
      fontSize: sizes.small,
      fontWeight: "bold",
      marginTop: 6,
      marginBottom: 3,
      color: COLORS.text,
    },
    skillTags: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 3,
      marginBottom: 6,
    },
    skillTag: {
      fontSize: sizes.small - 1,
      backgroundColor: "#eff6ff",
      color: COLORS.accent,
      paddingHorizontal: 5,
      paddingVertical: 2,
    },
    certItem: {
      marginBottom: 6,
    },
    certName: {
      fontSize: sizes.small,
      fontWeight: "bold",
    },
    certIssuer: {
      fontSize: sizes.small - 1,
      color: COLORS.textSecondary,
    },
    mainSectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: COLORS.accent,
      marginTop: 10,
      marginBottom: 6,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    item: {
      marginBottom: 10,
    },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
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
      marginBottom: 3,
    },
    bullet: {
      flexDirection: "row",
      fontSize: sizes.bullet,
      marginBottom: 1,
      paddingLeft: 10,
    },
    bulletDot: {
      width: 8,
      fontSize: sizes.bullet,
      color: COLORS.accent,
    },
    projectCard: {
      backgroundColor: "#f8fafc",
      padding: 8,
      marginBottom: 8,
      borderLeft: `2pt solid ${COLORS.accent}`,
    },
    projectName: {
      fontWeight: "bold",
      fontSize: sizes.body,
      marginBottom: 2,
    },
    projectTech: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 4,
      marginTop: 3,
    },
    projectTechTag: {
      fontSize: sizes.small - 1,
      color: COLORS.accent,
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
    <View style={styles.item}>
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
    <View style={styles.projectCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.projectName}>{item.name}</Text>
        {item.url && (
          <Link src={item.url} style={{ fontSize: 8, color: COLORS.accent }}>
            View
          </Link>
        )}
      </View>
      {item.description && (
        <MarkdownText style={{ fontSize: 9, marginBottom: 2 }}>
          {item.description}
        </MarkdownText>
      )}
      {item.techStack.length > 0 && (
        <View style={styles.projectTech}>
          {item.techStack.map((tech, i) => (
            <Text key={i} style={styles.projectTechTag}>
              {tech}
              {i < item.techStack.length - 1 ? " •" : ""}
            </Text>
          ))}
        </View>
      )}
      {item.bullets.length > 0 && (
        <View style={{ marginTop: 4 }}>
          {item.bullets.map((bullet, i) => (
            <View key={i} style={styles.bullet}>
              <Text style={styles.bulletDot}>•</Text>
              <MarkdownText style={{ flex: 1, fontSize: 9 }}>
                {bullet}
              </MarkdownText>
            </View>
          ))}
        </View>
      )}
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
    <View style={styles.certItem}>
      <Text style={styles.certName}>{item.name}</Text>
      <Text style={styles.certIssuer}>
        {item.issuer} • {item.date}
      </Text>
      {item.url && (
        <Link
          src={item.url}
          style={{ fontSize: 7, color: COLORS.accent, marginTop: 1 }}
        >
          View Certificate
        </Link>
      )}
    </View>
  );
}

function MainSectionItemComponent({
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
        <View style={{ marginBottom: 6 }}>
          <Text style={{ fontWeight: "bold", fontSize: 10 }}>
            {customItem.title}
          </Text>
          <MarkdownText style={{ fontSize: 9, marginTop: 2 }}>
            {customItem.content}
          </MarkdownText>
        </View>
      );
    default:
      return null;
  }
}

export function TechModernTemplate({ content }: TemplateProps) {
  const { personal, sections, style } = content;
  const font = style?.font || DEFAULT_STYLE.font;
  const sizePreset = style?.sizePreset || DEFAULT_STYLE.sizePreset;
  const styles = createStyles(font, sizePreset);

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const certSections = sections.filter(
    (s) => s.visible && s.type === "certifications",
  );
  const mainSections = sections.filter(
    (s) => s.visible && s.type !== "skills" && s.type !== "certifications",
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{personal.name || "Your Name"}</Text>
          <Text style={styles.contactText}>
            {[personal.email, personal.phone, personal.location]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          {personal.links.length > 0 && (
            <Text style={styles.linksText}>
              {personal.links.map((link, index) => (
                <React.Fragment key={link.id}>
                  <Link src={link.url} style={styles.link}>
                    {link.label}
                  </Link>
                  {index < personal.links.length - 1 && (
                    <Text style={styles.linkSeparator}>{" • "}</Text>
                  )}
                </React.Fragment>
              ))}
            </Text>
          )}
        </View>

        <View style={styles.container}>
          {/* Sidebar */}
          <View style={styles.sidebar}>
            {/* Skills */}
            {sidebarSections.map((section) => (
              <View key={section.id}>
                <Text style={styles.sidebarSectionTitle}>{section.title}</Text>
                {section.items.map((item) => {
                  const skillItem = item as SkillsItem;
                  return (
                    <View key={item.id}>
                      <Text style={styles.skillCategory}>
                        {skillItem.category}
                      </Text>
                      <View style={styles.skillTags}>
                        {skillItem.skills.map((skill, i) => (
                          <Text key={i} style={styles.skillTag}>
                            {skill}
                          </Text>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            ))}

            {/* Certifications */}
            {certSections.map((section) => (
              <View key={section.id}>
                <Text style={styles.sidebarSectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <CertificationsItemComponent
                    key={item.id}
                    item={item as CertificationsItem}
                    styles={styles}
                  />
                ))}
              </View>
            ))}
          </View>

          {/* Main Content */}
          <View style={styles.main}>
            {/* Summary */}
            {personal.summary && (
              <>
                <Text style={styles.mainSectionTitle}>Summary</Text>
                <MarkdownText
                  style={{ fontSize: 10, marginBottom: 10, lineHeight: 1.4 }}
                >
                  {personal.summary}
                </MarkdownText>
              </>
            )}

            {/* Main Sections */}
            {mainSections.map((section) => (
              <View key={section.id}>
                <Text style={styles.mainSectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <MainSectionItemComponent
                    key={item.id}
                    item={item}
                    styles={styles}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
