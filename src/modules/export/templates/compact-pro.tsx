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
  const sizes = getEffectiveSizes("compact-pro", sizePreset);
  const spacing = SPACING["compact-pro"];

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
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      paddingBottom: spacing.headerPaddingBottom,
      marginBottom: spacing.headerMarginBottom,
    },
    headerLeft: {
      flex: 1,
      paddingRight: 15,
    },
    headerRight: {
      textAlign: "right",
      paddingTop: 4,
    },
    name: {
      fontSize: sizes.name,
      fontWeight: "bold",
      marginBottom: 4,
    },
    summary: {
      fontSize: sizes.small,
      color: COLORS.textSecondary,
      marginTop: 6,
      lineHeight: sizes.lineHeight,
    },
    contactInfo: {
      fontSize: sizes.contact,
      marginBottom: 2,
      color: COLORS.textTertiary,
    },
    link: {
      fontSize: sizes.contact,
      color: COLORS.accent,
      marginBottom: 2,
      textDecoration: "none",
    },
    sectionTitle: {
      fontSize: sizes.sectionTitle,
      fontWeight: "bold",
      textTransform: "uppercase",
      borderBottomWidth: 1,
      borderBottomColor: COLORS.borderLight,
      borderBottomStyle: "solid",
      paddingBottom: 2,
      marginBottom: spacing.sectionMarginBottom,
      marginTop: spacing.sectionMarginTop,
    },
    item: {
      marginBottom: spacing.itemMarginBottom,
    },
    itemGrid: {
      flexDirection: "row",
      gap: spacing.gridGap,
    },
    dateCol: {
      width: spacing.dateColWidth,
      textAlign: "right",
      fontSize: sizes.small,
      color: COLORS.textSecondary,
    },
    contentCol: {
      flex: 1,
    },
    role: {
      fontWeight: "bold",
      fontSize: sizes.body,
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
      paddingLeft: spacing.bulletPaddingLeft,
    },
    bulletDot: {
      width: 8,
      fontSize: sizes.bullet,
    },
    skillsCategory: {
      width: spacing.dateColWidth,
      textAlign: "right",
      fontWeight: "bold",
      fontSize: sizes.small,
    },
    skillsList: {
      flex: 1,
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
      <View style={styles.itemGrid}>
        <Text style={styles.dateCol}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
        <View style={styles.contentCol}>
          <Text style={styles.role}>{item.role}</Text>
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
      </View>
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
      <View style={styles.itemGrid}>
        <Text style={styles.dateCol}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
        <View style={styles.contentCol}>
          <Text style={styles.role}>{item.degree}</Text>
          <Text style={styles.company}>
            {item.institution}
            {item.location ? `, ${item.location}` : ""}
          </Text>
          {item.gpa && (
            <Text style={{ fontSize: 9, color: COLORS.textSecondary }}>
              GPA: {item.gpa}
            </Text>
          )}
        </View>
      </View>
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
    <View style={styles.item}>
      <View style={styles.itemGrid}>
        <Text style={styles.skillsCategory}>{item.category}</Text>
        <Text style={styles.skillsList}>{item.skills.join(", ")}</Text>
      </View>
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
      <View style={styles.itemGrid}>
        <Text style={styles.dateCol}>{item.name}</Text>
        <View style={styles.contentCol}>
          {item.description && (
            <MarkdownText style={{ fontSize: 9 }}>
              {item.description}
            </MarkdownText>
          )}
          {item.techStack.length > 0 && (
            <Text
              style={{
                fontSize: 9,
                color: COLORS.textSecondary,
                marginTop: 2,
                marginBottom: 2,
              }}
            >
              | {item.techStack.join(", ")}
            </Text>
          )}
          {item.bullets.map((bullet, i) => (
            <View key={i} style={styles.bullet}>
              <Text style={styles.bulletDot}>•</Text>
              <MarkdownText style={{ flex: 1 }}>{bullet}</MarkdownText>
            </View>
          ))}
        </View>
      </View>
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
      <View style={styles.itemGrid}>
        <Text style={styles.dateCol}>{item.date}</Text>
        <View style={styles.contentCol}>
          <Text style={styles.role}>
            {item.name} - {item.issuer}
          </Text>
          {item.url && (
            <Link
              src={item.url}
              style={{ fontSize: 8, color: COLORS.accent, marginTop: 2 }}
            >
              View Certificate
            </Link>
          )}
        </View>
      </View>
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
      <View style={styles.itemGrid}>
        <Text style={styles.skillsCategory}>{item.title}</Text>
        <MarkdownText style={styles.skillsList}>{item.content}</MarkdownText>
      </View>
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

export function CompactProTemplate({ content }: TemplateProps) {
  const { personal, sections, style } = content;
  const font = style?.font || DEFAULT_STYLE.font;
  const sizePreset = style?.sizePreset || DEFAULT_STYLE.sizePreset;
  const styles = createStyles(font, sizePreset);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.name}>{personal.name || "Your Name"}</Text>
            {personal.summary && (
              <MarkdownText style={styles.summary}>
                {personal.summary}
              </MarkdownText>
            )}
          </View>
          <View style={styles.headerRight}>
            {personal.email && (
              <Text style={styles.contactInfo}>{personal.email}</Text>
            )}
            {personal.phone && (
              <Text style={styles.contactInfo}>{personal.phone}</Text>
            )}
            {personal.location && (
              <Text style={styles.contactInfo}>{personal.location}</Text>
            )}
            {personal.links.map((link) => (
              <Link key={link.id} src={link.url} style={styles.link}>
                {link.label}
              </Link>
            ))}
          </View>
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
