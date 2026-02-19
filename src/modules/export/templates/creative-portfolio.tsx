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
  mmToPt,
  type FontOption,
  type SizePreset,
  DEFAULT_STYLE,
} from "@/lib/template-styles";
import { MarkdownText } from "@/components/pdf/renderer/markdown-text";

interface TemplateProps {
  content: ResumeContent;
}

const CREATIVE_ACCENT = "#0D9488";

function createStyles(font: FontOption, sizePreset: SizePreset) {
  const fontConfig = FONTS[font];
  const sizes = getEffectiveSizes("creative-portfolio", sizePreset);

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
    container: {
      flexDirection: "row",
      minHeight: "100%",
    },
    sidebar: {
      width: "30%",
      backgroundColor: "#f8fafc",
      paddingTop: mmToPt(15),
      paddingBottom: mmToPt(15),
      paddingLeft: 12,
      paddingRight: 12,
      borderRight: `2pt solid ${CREATIVE_ACCENT}`,
    },
    main: {
      width: "70%",
      paddingTop: mmToPt(15),
      paddingBottom: mmToPt(15),
      paddingLeft: 15,
      paddingRight: 12,
    },
    sidebarName: {
      fontSize: Math.min(sizes.name * 0.7, 18),
      fontWeight: "bold",
      color: CREATIVE_ACCENT,
      marginBottom: 12,
      textAlign: "center",
    },
    sidebarSectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: CREATIVE_ACCENT,
      marginTop: 12,
      marginBottom: 6,
      borderBottom: `1pt solid ${CREATIVE_ACCENT}`,
      paddingBottom: 2,
    },
    contactItem: {
      fontSize: sizes.contact,
      marginBottom: 4,
      color: COLORS.textSecondary,
      wordWrap: "break-word",
    },
    sidebarLink: {
      fontSize: sizes.small,
      color: CREATIVE_ACCENT,
      marginBottom: 3,
      textDecoration: "none",
      wordWrap: "break-word",
    },
    skillCategory: {
      fontSize: sizes.small,
      fontWeight: "bold",
      marginTop: 6,
      marginBottom: 2,
    },
    skillList: {
      fontSize: sizes.small - 1,
      color: COLORS.textTertiary,
      marginBottom: 4,
      wordWrap: "break-word",
    },
    certItem: {
      fontSize: sizes.small,
      marginBottom: 3,
    },
    mainSummary: {
      fontSize: sizes.body,
      lineHeight: sizes.lineHeight,
      marginBottom: 12,
      color: COLORS.textTertiary,
      fontStyle: "italic",
    },
    mainSectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: CREATIVE_ACCENT,
      marginTop: 10,
      marginBottom: 6,
      borderBottom: `1pt solid ${CREATIVE_ACCENT}`,
      paddingBottom: 2,
    },
    item: {
      marginBottom: 8,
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
      marginBottom: 2,
    },
    bullet: {
      flexDirection: "row",
      fontSize: sizes.bullet,
      marginBottom: 1,
      paddingLeft: 12,
    },
    bulletDot: {
      width: 8,
      fontSize: sizes.bullet,
      color: CREATIVE_ACCENT,
    },
    projectName: {
      fontWeight: "bold",
      fontSize: sizes.body,
    },
    projectTech: {
      fontSize: sizes.small - 1,
      color: COLORS.textSecondary,
      marginTop: 1,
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
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.projectName}>{item.name}</Text>
        {item.url && (
          <Link src={item.url} style={{ fontSize: 8, color: CREATIVE_ACCENT }}>
            View
          </Link>
        )}
      </View>
      {item.description && (
        <MarkdownText style={{ fontSize: 9, marginBottom: 1 }}>
          {item.description}
        </MarkdownText>
      )}
      {item.techStack.length > 0 && (
        <Text style={styles.projectTech}>{item.techStack.join(" • ")}</Text>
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
    <View style={{ marginBottom: 4 }}>
      <Text style={{ fontSize: 9, fontWeight: "bold" }}>{item.name}</Text>
      <Text style={{ fontSize: 8, color: COLORS.textSecondary }}>
        {item.issuer} • {item.date}
      </Text>
      {item.url && (
        <Link
          src={item.url}
          style={{ fontSize: 7, color: CREATIVE_ACCENT, marginTop: 1 }}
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

export function CreativePortfolioTemplate({ content }: TemplateProps) {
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
        <View style={styles.container}>
          {/* Sidebar */}
          <View style={styles.sidebar}>
            <Text style={styles.sidebarName}>
              {personal.name || "Your Name"}
            </Text>

            {/* Contact */}
            <Text style={styles.sidebarSectionTitle}>Contact</Text>
            {personal.email && (
              <Text style={styles.contactItem}>{personal.email}</Text>
            )}
            {personal.phone && (
              <Text style={styles.contactItem}>{personal.phone}</Text>
            )}
            {personal.location && (
              <Text style={styles.contactItem}>{personal.location}</Text>
            )}

            {/* Links */}
            {personal.links.length > 0 && (
              <>
                <Text style={styles.sidebarSectionTitle}>Links</Text>
                {personal.links.map((link) => (
                  <Link key={link.id} src={link.url} style={styles.sidebarLink}>
                    {link.label}
                  </Link>
                ))}
              </>
            )}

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
                      <Text style={styles.skillList}>
                        {skillItem.skills.join(" • ")}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}

            {/* Certifications in sidebar */}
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
              <MarkdownText style={styles.mainSummary}>
                {personal.summary}
              </MarkdownText>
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
