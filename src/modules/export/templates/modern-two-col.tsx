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
  SPACING,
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
  const sizes = getEffectiveSizes("modern-two-col", sizePreset);
  const spacing = SPACING["modern-two-col"];

  return StyleSheet.create({
    page: {
      fontFamily: fontConfig.pdf,
      fontSize: sizes.body,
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
      width: "33%",
      backgroundColor: COLORS.sidebarBg,
      paddingTop: spacing.sidebarPadding,
      paddingBottom: spacing.sidebarPadding,
      paddingLeft: 10,
      paddingRight: 10,
    },
    main: {
      width: "67%",
      paddingTop: spacing.mainPadding,
      paddingBottom: spacing.mainPadding,
      paddingLeft: 15,
      paddingRight: 10,
    },
    sidebarHeader: {
      textAlign: "center",
      marginBottom: 10,
    },
    name: {
      fontSize: sizes.name,
      fontWeight: "bold",
      color: COLORS.accent,
      marginBottom: 4,
    },
    sidebarContact: {
      fontSize: sizes.contact,
      color: COLORS.textSecondary,
      marginBottom: 2,
    },
    sectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: COLORS.accent,
      marginBottom: spacing.sectionMarginBottom,
      marginTop: spacing.sectionMarginTop,
    },
    link: {
      fontSize: sizes.small,
      color: COLORS.accent,
      marginBottom: 2,
      textDecoration: "none",
    },
    skillsCategory: {
      fontSize: sizes.small,
      fontWeight: "bold",
      marginBottom: 1,
    },
    skillsList: {
      fontSize: sizes.small,
      marginBottom: 8,
      color: COLORS.textTertiary,
    },
    mainSectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      color: COLORS.accent,
      marginBottom: spacing.sectionMarginBottom,
      marginTop: 8,
    },
    item: {
      marginBottom: spacing.itemMarginBottom,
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
      color: COLORS.textSecondary,
      marginBottom: 3,
    },
    bullet: {
      flexDirection: "row",
      fontSize: sizes.bullet,
      marginBottom: 1,
      paddingLeft: spacing.bulletPaddingLeft,
    },
    bulletDot: {
      width: 8,
      fontSize: sizes.bullet,
    },
    aboutText: {
      fontSize: sizes.body,
      lineHeight: sizes.lineHeight,
      color: COLORS.textTertiary,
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
          <Text style={styles.bulletDot}>–</Text>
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
      </Text>
      {item.gpa && <Text style={styles.company}>GPA: {item.gpa}</Text>}
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>–</Text>
          <MarkdownText style={{ flex: 1 }}>{bullet}</MarkdownText>
        </View>
      ))}
    </View>
  );
}

function SkillsItemComponent({
  item,
  styles,
}: {
  item: SkillsItem;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={styles.skillsCategory}>{item.category}</Text>
      <Text style={styles.skillsList}>{item.skills.join(", ")}</Text>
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
        <Text style={styles.role}>{item.name}</Text>
        {item.url && (
          <Link src={item.url} style={{ fontSize: 8, color: COLORS.accent }}>
            View
          </Link>
        )}
      </View>
      {item.description && (
        <MarkdownText
          style={{ fontSize: 9, color: COLORS.textSecondary, marginBottom: 2 }}
        >
          {item.description}
        </MarkdownText>
      )}
      {item.techStack.length > 0 && (
        <Text style={{ fontSize: 8, color: COLORS.textSecondary }}>
          Tech: {item.techStack.join(", ")}
        </Text>
      )}
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>–</Text>
          <MarkdownText style={{ flex: 1 }}>{bullet}</MarkdownText>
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
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.name}</Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>
      <Text style={styles.company}>{item.issuer}</Text>
      {item.url && (
        <Link src={item.url} style={{ fontSize: 8, color: COLORS.accent }}>
          View Certificate
        </Link>
      )}
    </View>
  );
}

function CustomItemComponent({
  item,
  styles,
}: {
  item: CustomItem;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.item}>
      <Text style={styles.role}>{item.title}</Text>
      <MarkdownText
        style={{ fontSize: 9, color: COLORS.textSecondary, marginTop: 2 }}
      >
        {item.content}
      </MarkdownText>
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
      return <CustomItemComponent item={item as CustomItem} styles={styles} />;
    default:
      return null;
  }
}

export function ModernTwoColTemplate({ content }: TemplateProps) {
  const { personal, sections, style } = content;
  const font = style?.font || DEFAULT_STYLE.font;
  const sizePreset = style?.sizePreset || DEFAULT_STYLE.sizePreset;
  const styles = createStyles(font, sizePreset);

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const mainSections = sections.filter((s) => s.visible && s.type !== "skills");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.name}>{personal.name || "Your Name"}</Text>
              <Text style={styles.sidebarContact}>{personal.email}</Text>
              <Text style={styles.sidebarContact}>{personal.phone}</Text>
              <Text style={styles.sidebarContact}>{personal.location}</Text>
            </View>

            {personal.links.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Links</Text>
                {personal.links.map((link) => (
                  <Link key={link.id} src={link.url} style={styles.link}>
                    {link.label}
                  </Link>
                ))}
              </View>
            )}

            {sidebarSections.map((section) => (
              <View key={section.id}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <SkillsItemComponent
                    key={item.id}
                    item={item as SkillsItem}
                    styles={styles}
                  />
                ))}
              </View>
            ))}
          </View>

          <View style={styles.main}>
            {personal.summary && (
              <View style={{ marginBottom: 10 }}>
                <Text style={styles.mainSectionTitle}>About</Text>
                <MarkdownText style={styles.aboutText}>
                  {personal.summary}
                </MarkdownText>
              </View>
            )}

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
