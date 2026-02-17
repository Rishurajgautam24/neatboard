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

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    lineHeight: 1.3,
    paddingTop: "12mm",
    paddingBottom: "12mm",
    paddingLeft: "12mm",
    paddingRight: "12mm",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 4,
    marginBottom: 6,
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
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  summary: {
    fontSize: 9,
    color: "#666666",
    marginTop: 6,
    lineHeight: 1.4,
  },
  contactInfo: {
    fontSize: 9,
    marginBottom: 2,
    color: "#333333",
  },
  link: {
    fontSize: 9,
    color: "#2563eb",
    marginBottom: 2,
    textDecoration: "none",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    textTransform: "uppercase",
    borderBottomWidth: 1,
    borderBottomColor: "#cccccc",
    borderBottomStyle: "solid",
    paddingBottom: 2,
    marginBottom: 6,
    marginTop: 8,
  },
  item: {
    marginBottom: 6,
  },
  itemGrid: {
    flexDirection: "row",
    gap: 12,
  },
  dateCol: {
    width: 85,
    textAlign: "right",
    fontSize: 9,
    color: "#666666",
  },
  contentCol: {
    flex: 1,
  },
  role: {
    fontWeight: "bold",
    fontSize: 10,
  },
  company: {
    fontSize: 9,
    color: "#444444",
    marginBottom: 2,
  },
  bullet: {
    flexDirection: "row",
    fontSize: 9,
    marginBottom: 1,
    paddingLeft: 12,
  },
  bulletDot: {
    width: 8,
    fontSize: 9,
  },
  skillsCategory: {
    width: 85,
    textAlign: "right",
    fontWeight: "bold",
    fontSize: 9,
  },
  skillsList: {
    flex: 1,
    fontSize: 9,
  },
});

function ExperienceItemComponent({ item }: { item: ExperienceItem }) {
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
              <Text style={{ flex: 1 }}>{bullet}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function EducationItemComponent({ item }: { item: EducationItem }) {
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
            <Text style={{ fontSize: 9, color: "#666666" }}>
              GPA: {item.gpa}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

function SkillsItemComponent({ item }: { item: SkillsItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemGrid}>
        <Text style={styles.skillsCategory}>{item.category}</Text>
        <Text style={styles.skillsList}>{item.skills.join(", ")}</Text>
      </View>
    </View>
  );
}

function ProjectsItemComponent({ item }: { item: ProjectsItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemGrid}>
        <Text style={styles.dateCol}>{item.name}</Text>
        <View style={styles.contentCol}>
          <Text style={{ fontSize: 9 }}>{item.description}</Text>
          {item.techStack.length > 0 && (
            <Text style={{ fontSize: 9, color: "#666666", marginTop: 2 }}>
              | {item.techStack.join(", ")}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

function CertificationsItemComponent({ item }: { item: CertificationsItem }) {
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
              style={{ fontSize: 8, color: "#2563eb", marginTop: 2 }}
            >
              View Certificate
            </Link>
          )}
        </View>
      </View>
    </View>
  );
}

function CustomItemComponent({ item }: { item: CustomItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemGrid}>
        <Text style={styles.skillsCategory}>{item.title}</Text>
        <Text style={styles.skillsList}>{item.content}</Text>
      </View>
    </View>
  );
}

function SectionItemComponent({ item }: { item: SectionItem }) {
  switch (item.type) {
    case "experience":
      return <ExperienceItemComponent item={item as ExperienceItem} />;
    case "education":
      return <EducationItemComponent item={item as EducationItem} />;
    case "skills":
      return <SkillsItemComponent item={item as SkillsItem} />;
    case "projects":
      return <ProjectsItemComponent item={item as ProjectsItem} />;
    case "certifications":
      return <CertificationsItemComponent item={item as CertificationsItem} />;
    case "custom":
      return <CustomItemComponent item={item as CustomItem} />;
    default:
      return null;
  }
}

export function CompactProTemplate({ content }: { content: ResumeContent }) {
  const { personal, sections } = content;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header - Split Layout */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.name}>{personal.name || "Your Name"}</Text>
            {personal.summary && (
              <Text style={styles.summary}>{personal.summary}</Text>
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

        {/* Sections */}
        {sections
          .filter((s) => s.visible)
          .map((section) => (
            <View key={section.id}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {section.items.map((item) => (
                <SectionItemComponent key={item.id} item={item} />
              ))}
            </View>
          ))}
      </Page>
    </Document>
  );
}
