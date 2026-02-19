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
  const sizes = getEffectiveSizes("ats-single", sizePreset);
  const spacing = SPACING["ats-single"];

  return StyleSheet.create({
    page: {
      paddingTop: `${PAGE.paddingTop}mm`,
      paddingBottom: `${PAGE.paddingBottom}mm`,
      paddingLeft: `${PAGE.paddingLeft}mm`,
      paddingRight: `${PAGE.paddingRight}mm`,
      fontFamily: fontConfig.pdf,
      fontSize: sizes.body,
    },
    header: {
      textAlign: "center",
      paddingBottom: spacing.headerPaddingBottom,
      marginBottom: spacing.headerMarginBottom,
    },
    name: {
      fontSize: sizes.name,
      fontWeight: "bold",
      marginBottom: 8,
    },
    contact: {
      fontSize: sizes.contact,
      marginBottom: 3,
    },
    links: {
      fontSize: sizes.contact,
      marginTop: 3,
      color: COLORS.accent,
    },
    link: {
      color: COLORS.accent,
      textDecoration: "none",
    },
    summary: {
      fontSize: sizes.small,
      marginTop: 6,
      marginBottom: 2,
      textAlign: "left",
      lineHeight: sizes.lineHeight,
    },
    sectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
      borderBottomStyle: "solid",
      paddingBottom: 2,
      marginBottom: spacing.sectionMarginBottom,
      marginTop: spacing.sectionMarginTop,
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
      textAlign: "right",
    },
    company: {
      fontSize: sizes.body,
      marginBottom: 3,
    },
    bullet: {
      flexDirection: "row",
      fontSize: sizes.bullet,
      marginBottom: spacing.bulletMarginBottom,
      paddingLeft: spacing.bulletPaddingLeft,
    },
    bulletDot: {
      width: 12,
      fontSize: sizes.bullet,
    },
    skillsCategory: {
      fontWeight: "bold",
      fontSize: sizes.small,
    },
    skillsText: {
      fontSize: sizes.small,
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
      <Text>
        <Text style={styles.skillsCategory}>{item.category}: </Text>
        <Text style={styles.skillsText}>{item.skills.join(", ")}</Text>
      </Text>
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
          <Link src={item.url} style={{ fontSize: 9, color: COLORS.accent }}>
            View Project
          </Link>
        )}
      </View>
      {item.description && (
        <MarkdownText
          style={{ fontSize: 10, marginBottom: 3, lineHeight: 1.3 }}
        >
          {item.description}
        </MarkdownText>
      )}
      {item.techStack.length > 0 && (
        <Text
          style={{ fontSize: 9, color: COLORS.textSecondary, marginBottom: 3 }}
        >
          Tech: {item.techStack.join(", ")}
        </Text>
      )}
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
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
        <Link
          src={item.url}
          style={{ fontSize: 9, color: COLORS.accent, marginTop: 2 }}
        >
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
      <MarkdownText style={{ fontSize: 10, marginTop: 3, lineHeight: 1.4 }}>
        {item.content}
      </MarkdownText>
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
    case "skills":
      return <SkillsItemComponent item={item as SkillsItem} styles={styles} />;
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

export function ATSSingleTemplate({ content }: TemplateProps) {
  const { personal, sections, style } = content;
  const font = style?.font || DEFAULT_STYLE.font;
  const sizePreset = style?.sizePreset || DEFAULT_STYLE.sizePreset;
  const styles = createStyles(font, sizePreset);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{personal.name || "Your Name"}</Text>
          <Text style={styles.contact}>
            {[personal.email, personal.phone, personal.location]
              .filter(Boolean)
              .join(" • ")}
          </Text>
          {personal.links.length > 0 && (
            <View
              style={{
                marginTop: 5,
                flexDirection: "row",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {personal.links.map((link, index) => (
                <View key={link.id} style={{ flexDirection: "row" }}>
                  <Link src={link.url} style={styles.link}>
                    {link.label}
                  </Link>
                  {index < personal.links.length - 1 && (
                    <Text style={{ marginHorizontal: 5 }}>•</Text>
                  )}
                </View>
              ))}
            </View>
          )}
          {personal.summary && (
            <MarkdownText style={styles.summary}>
              {personal.summary}
            </MarkdownText>
          )}
        </View>

        {sections
          .filter((s) => s.visible)
          .map((section) => (
            <View key={section.id}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {section.items.map((item) => (
                <SectionItemComponent
                  key={item.id}
                  item={item}
                  styles={styles}
                />
              ))}
            </View>
          ))}
      </Page>
    </Document>
  );
}
