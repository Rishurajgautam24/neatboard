import React from "react";
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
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
  },
  container: {
    flexDirection: "row",
    height: "100%",
  },
  sidebar: {
    width: "33%",
    backgroundColor: "#f5f5f5",
    padding: 15,
  },
  main: {
    width: "67%",
    padding: 15,
    paddingLeft: 30,
  },
  sidebarHeader: {
    textAlign: "center",
    marginBottom: 20,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 5,
  },
  sidebarContact: {
    fontSize: 9,
    color: "#666",
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 10,
    marginTop: 15,
  },
  link: {
    fontSize: 9,
    color: "#2563eb",
    marginBottom: 2,
  },
  skillsCategory: {
    fontSize: 9,
    fontWeight: "bold",
    marginBottom: 2,
  },
  skillsList: {
    fontSize: 9,
    marginBottom: 8,
  },
  mainSectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 10,
    marginTop: 15,
  },
  item: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  role: {
    fontWeight: "bold",
    fontSize: 10,
  },
  date: {
    fontSize: 9,
    color: "#666",
  },
  company: {
    fontSize: 9,
    color: "#666",
    marginBottom: 3,
  },
  bullet: {
    flexDirection: "row",
    fontSize: 9,
    marginBottom: 1,
    paddingLeft: 8,
  },
  bulletDot: {
    width: 6,
  },
  aboutText: {
    fontSize: 10,
    lineHeight: 1.4,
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
          <Text style={{ fontSize: 8, color: "#2563eb" }}>View</Text>
        )}
      </View>
      {item.description && (
        <Text style={{ fontSize: 9, color: "#666", marginBottom: 2 }}>
          {item.description}
        </Text>
      )}
      {item.techStack.length > 0 && (
        <Text style={{ fontSize: 8, color: "#666" }}>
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
    </View>
  );
}

function CustomItemComponent({ item }: { item: CustomItem }) {
  return (
    <View style={styles.item}>
      <Text style={styles.role}>{item.title}</Text>
      <Text style={{ fontSize: 9, color: "#666", marginTop: 2 }}>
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
                  <Text key={link.id} style={styles.link}>
                    {link.label}
                  </Text>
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
              <View style={{ marginBottom: 20 }}>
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
