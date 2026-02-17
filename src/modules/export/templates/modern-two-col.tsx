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
    fontSize: 10,
    paddingTop: "12mm",
    paddingBottom: "12mm",
    paddingLeft: "12mm",
    paddingRight: "12mm",
  },
  container: {
    flexDirection: "row",
    minHeight: "100%",
  },
  sidebar: {
    width: "33%",
    backgroundColor: "#f5f5f5",
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 10,
    paddingRight: 10,
  },
  main: {
    width: "67%",
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 15,
    paddingRight: 10,
  },
  sidebarHeader: {
    textAlign: "center",
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 4,
  },
  sidebarContact: {
    fontSize: 9,
    color: "#666666",
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 6,
    marginTop: 10,
  },
  link: {
    fontSize: 9,
    color: "#2563eb",
    marginBottom: 2,
    textDecoration: "none",
  },
  skillsCategory: {
    fontSize: 9,
    fontWeight: "bold",
    marginBottom: 1,
  },
  skillsList: {
    fontSize: 9,
    marginBottom: 8,
    color: "#444444",
  },
  mainSectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 6,
    marginTop: 8,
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
    fontSize: 10,
    flex: 1,
  },
  date: {
    fontSize: 9,
    color: "#666666",
  },
  company: {
    fontSize: 9,
    color: "#666666",
    marginBottom: 3,
  },
  bullet: {
    flexDirection: "row",
    fontSize: 9,
    marginBottom: 1,
    paddingLeft: 10,
  },
  bulletDot: {
    width: 8,
    fontSize: 9,
  },
  aboutText: {
    fontSize: 10,
    lineHeight: 1.3,
    color: "#333333",
  },
});

function ExperienceItemComponent({ item }: { item: ExperienceItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.role}</Text>
        <Text style={styles.date}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
      </View>
      <Text style={styles.company}>{item.company}</Text>
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>–</Text>
          <Text style={{ flex: 1 }}>{bullet}</Text>
        </View>
      ))}
    </View>
  );
}

function EducationItemComponent({ item }: { item: EducationItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.degree}</Text>
        <Text style={styles.date}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
      </View>
      <Text style={styles.company}>{item.institution}</Text>
      {item.gpa && <Text style={styles.company}>GPA: {item.gpa}</Text>}
    </View>
  );
}

function SkillsItemComponent({ item }: { item: SkillsItem }) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={styles.skillsCategory}>{item.category}</Text>
      <Text style={styles.skillsList}>{item.skills.join(", ")}</Text>
    </View>
  );
}

function ProjectsItemComponent({ item }: { item: ProjectsItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.name}</Text>
        {item.url && (
          <Link src={item.url} style={{ fontSize: 8, color: "#2563eb" }}>
            View
          </Link>
        )}
      </View>
      {item.description && (
        <Text style={{ fontSize: 9, color: "#666666", marginBottom: 2 }}>
          {item.description}
        </Text>
      )}
      {item.techStack.length > 0 && (
        <Text style={{ fontSize: 8, color: "#666666" }}>
          Tech: {item.techStack.join(", ")}
        </Text>
      )}
    </View>
  );
}

function CertificationsItemComponent({ item }: { item: CertificationsItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.name}</Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>
      <Text style={styles.company}>{item.issuer}</Text>
      {item.url && (
        <Link src={item.url} style={{ fontSize: 8, color: "#2563eb" }}>
          View Certificate
        </Link>
      )}
    </View>
  );
}

function CustomItemComponent({ item }: { item: CustomItem }) {
  return (
    <View style={styles.item}>
      <Text style={styles.role}>{item.title}</Text>
      <Text style={{ fontSize: 9, color: "#666666", marginTop: 2 }}>
        {item.content}
      </Text>
    </View>
  );
}

function MainSectionItemComponent({ item }: { item: SectionItem }) {
  switch (item.type) {
    case "experience":
      return <ExperienceItemComponent item={item as ExperienceItem} />;
    case "education":
      return <EducationItemComponent item={item as EducationItem} />;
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

export function ModernTwoColTemplate({ content }: { content: ResumeContent }) {
  const { personal, sections } = content;

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const mainSections = sections.filter((s) => s.visible && s.type !== "skills");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          {/* Sidebar */}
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
                  />
                ))}
              </View>
            ))}
          </View>

          {/* Main Content */}
          <View style={styles.main}>
            {personal.summary && (
              <View style={{ marginBottom: 10 }}>
                <Text style={styles.mainSectionTitle}>About</Text>
                <Text style={styles.aboutText}>{personal.summary}</Text>
              </View>
            )}

            {mainSections.map((section) => (
              <View key={section.id}>
                <Text style={styles.mainSectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <MainSectionItemComponent key={item.id} item={item} />
                ))}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
